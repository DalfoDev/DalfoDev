"""
Refreshes the numbers inside dark_mode.svg / light_mode.svg:
age, repos, contributed repos, stars, followers, commits, and lines of code.

Env vars:
    ACCESS_TOKEN  personal access token (see README notes)
    USER_NAME     your GitHub username (DalfoDev)

Lines of code are cached locally in cache/loc.json. The cache can contain private
repository names and is ignored by Git.
"""
import datetime
import hashlib
import json
import os
import re
from pathlib import Path

import requests
from dateutil import relativedelta
from lxml import etree

from make_svg import dots

# ----------------------------- EDIT THIS -----------------------------
BIRTHDAY = datetime.datetime(2005, 2, 12)
# ---------------------------------------------------------------------

TOKEN = os.environ["ACCESS_TOKEN"]
USER = os.environ["USER_NAME"]
HEADERS = {"Authorization": f"bearer {TOKEN}"}
CACHE_FILE = "cache/loc.json"
AFFILIATIONS = ["OWNER", "COLLABORATOR", "ORGANIZATION_MEMBER"]


def gql(query, variables):
    r = requests.post("https://api.github.com/graphql",
                      json={"query": query, "variables": variables}, headers=HEADERS, timeout=60)
    if r.status_code != 200:
        raise RuntimeError(f"GitHub GraphQL request failed with HTTP {r.status_code}")
    data = r.json()
    if "errors" in data:
        error_types = ", ".join(
            str(error.get("type", "unknown")) for error in data["errors"]
        )
        raise RuntimeError(f"GitHub GraphQL returned errors: {error_types}")
    return data["data"]


def plural(n, word):
    return f"{n} {word}{'' if n == 1 else 's'}"


def age():
    d = relativedelta.relativedelta(datetime.datetime.today(), BIRTHDAY)
    s = f"{plural(d.years, 'year')}, {plural(d.months, 'month')}, {plural(d.days, 'day')}"
    return s + (" 🎂" if d.months == 0 and d.days == 0 else "")


def user_info():
    q = """query($login:String!){user(login:$login){id createdAt followers{totalCount}
           repositories(ownerAffiliations:[OWNER]){totalCount}}}"""
    u = gql(q, {"login": USER})["user"]
    return u["id"], u["createdAt"], u["followers"]["totalCount"], u["repositories"]["totalCount"]


def list_repos(affiliations):
    """All repos with my commit count on the default branch, plus stars."""
    q = """query($login:String!,$aff:[RepositoryAffiliation],$id:ID!,$cursor:String){
      user(login:$login){repositories(first:50,after:$cursor,ownerAffiliations:$aff){
        pageInfo{endCursor hasNextPage}
        nodes{nameWithOwner stargazerCount isEmpty
          defaultBranchRef{target{... on Commit{history(author:{id:$id}){totalCount}}}}}}}}"""
    repos, cursor = [], None
    while True:
        d = gql(q, {"login": USER, "aff": affiliations, "id": USER_ID, "cursor": cursor})
        block = d["user"]["repositories"]
        repos += block["nodes"]
        if not block["pageInfo"]["hasNextPage"]:
            return repos
        cursor = block["pageInfo"]["endCursor"]


def crawl_loc(full_name):
    """Additions/deletions from commits I authored on the default branch."""
    owner, name = full_name.split("/")
    q = """query($owner:String!,$name:String!,$id:ID!,$cursor:String){
      repository(owner:$owner,name:$name){defaultBranchRef{target{... on Commit{
        history(first:100,after:$cursor,author:{id:$id}){pageInfo{endCursor hasNextPage}
          nodes{additions deletions}}}}}}}"""
    add = dele = 0
    cursor = None
    while True:
        d = gql(q, {"owner": owner, "name": name, "id": USER_ID, "cursor": cursor})
        ref = d["repository"]["defaultBranchRef"]
        if not ref:
            return 0, 0
        h = ref["target"]["history"]
        for n in h["nodes"]:
            add += n["additions"]
            dele += n["deletions"]
        if not h["pageInfo"]["hasNextPage"]:
            return add, dele
        cursor = h["pageInfo"]["endCursor"]


def load_cache():
    try:
        with open(CACHE_FILE) as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return {}


def save_cache(cache):
    os.makedirs("cache", exist_ok=True)
    with open(CACHE_FILE, "w") as f:
        json.dump(cache, f, indent=1, sort_keys=True)


def total_commits(created_at):
    """Sum commit contributions year by year (the API caps a window at 1 year)."""
    q = """query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){
           contributionsCollection(from:$from,to:$to){totalCommitContributions
           restrictedContributionsCount}}}"""
    start = datetime.datetime.strptime(created_at, "%Y-%m-%dT%H:%M:%SZ")
    now = datetime.datetime.utcnow()
    total = 0
    while start < now:
        end = min(start + datetime.timedelta(days=364), now)
        c = gql(q, {"login": USER, "from": start.isoformat() + "Z", "to": end.isoformat() + "Z"}
                )["user"]["contributionsCollection"]
        total += c["totalCommitContributions"] + c["restrictedContributionsCount"]
        start = end + datetime.timedelta(seconds=1)
    return total


# ---------- SVG writing ----------
def fmt(n):
    return f"{n:,}" if isinstance(n, int) else str(n)


def set_text(root, el_id, text):
    el = root.find(f".//*[@id='{el_id}']")
    if el is not None:
        el.text = text


def justify(root, el_id, value, width=0):
    value = fmt(value)
    set_text(root, el_id, value)
    gap = max(0, width - len(value))
    dots = {0: "", 1: " ", 2: ". "}.get(gap, " " + "." * gap + " ")
    set_text(root, f"{el_id}_dots", dots)


def write_svg(path, stats):
    tree = etree.parse(path)
    root = tree.getroot()
    set_text(root, "age_data", stats["age"])
    set_text(root, "age_data_dots", dots("Uptime", stats["age"]))
    justify(root, "repo_data", stats["repos"], 6)
    justify(root, "contrib_data", stats["contrib"])
    justify(root, "star_data", stats["stars"], 14)
    justify(root, "commit_data", stats["commits"], 22)
    justify(root, "follower_data", stats["followers"], 10)
    justify(root, "loc_data", stats["loc"], 9)
    set_text(root, "loc_add", fmt(stats["add"]))
    set_text(root, "loc_del", fmt(stats["del"]))
    tree.write(path, encoding="utf-8", xml_declaration=True)


PROFILE_CARDS = (Path("dark_mode.svg"), Path("light_mode.svg"))


def update_readme_image_urls():
    readme = Path("README.md")
    original = readme.read_text(encoding="utf-8")
    updated = original
    for svg in PROFILE_CARDS:
        version = hashlib.sha256(svg.read_bytes()).hexdigest()[:12]
        pattern = rf'((?:srcset|src)="(?:[^"\s]*/)?{re.escape(svg.name)})(?:\?v=[0-9a-f]+)?"'
        updated = re.sub(pattern, rf'\g<1>?v={version}"', updated)
    if updated != original:
        readme.write_text(updated, encoding="utf-8")


if __name__ == "__main__":
    USER_ID, created, followers, repo_count = user_info()

    owned = list_repos(["OWNER"])
    stars = sum(r["stargazerCount"] for r in owned)
    everything = list_repos(AFFILIATIONS)

    cache = load_cache()
    add_total = del_total = 0
    for r in everything:
        name = r["nameWithOwner"]
        ref = r["defaultBranchRef"]
        mine = ref["target"]["history"]["totalCount"] if ref and ref["target"] else 0
        entry = cache.get(name)
        if entry is None or entry["commits"] != mine:
            a, d = crawl_loc(name) if mine else (0, 0)
            entry = cache[name] = {"commits": mine, "add": a, "del": d}
            save_cache(cache)           # persist as we go so a crash doesn't lose progress
        add_total += entry["add"]
        del_total += entry["del"]
    # drop repos that no longer exist
    live = {r["nameWithOwner"] for r in everything}
    cache = {k: v for k, v in cache.items() if k in live}
    save_cache(cache)

    stats = {
        "age": age(), "repos": repo_count, "contrib": len(everything), "stars": stars,
        "followers": followers, "commits": total_commits(created),
        "loc": add_total - del_total, "add": add_total, "del": del_total,
    }
    for svg in PROFILE_CARDS:
        write_svg(svg, stats)
    update_readme_image_urls()
    print(json.dumps(stats, indent=2))
