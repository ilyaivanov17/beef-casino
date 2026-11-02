#!/usr/bin/env python3
"""Static SEO/content audit for Beef Casino Hugo project; does not replace a Hugo build."""
from __future__ import annotations
from pathlib import Path
import argparse, re, sys, collections, tomllib
try:
    import yaml

    class UniqueKeyLoader(yaml.SafeLoader):
        """Reject duplicate YAML mapping keys instead of silently accepting the last value."""

    def _construct_unique_mapping(loader, node, deep=False):
        mapping = {}
        for key_node, value_node in node.value:
            key = loader.construct_object(key_node, deep=deep)
            if key in mapping:
                raise yaml.constructor.ConstructorError(
                    None, None, f"duplicate YAML key {key!r}", key_node.start_mark
                )
            mapping[key] = loader.construct_object(value_node, deep=deep)
        return mapping

    UniqueKeyLoader.add_constructor(
        yaml.resolver.BaseResolver.DEFAULT_MAPPING_TAG, _construct_unique_mapping
    )
except ImportError:
    yaml = None
LANGS = ('de','en','pl','es','pt','ja')
SUFFIX = {l: ('' if l == 'de' else f'.{l}') for l in LANGS}

def parse(path: Path):
    text = path.read_text(encoding='utf-8')
    m = re.match(r'^---\s*\n(.*?)\n---\s*\n?(.*)$', text, re.S)
    if not m: return {}, text, text
    raw, body = m.group(1), m.group(2)
    if yaml:
        try: data = yaml.load(raw, Loader=UniqueKeyLoader) or {}
        except Exception as e: raise ValueError(f'{path}: YAML front matter: {e}')
    else:
        # Dependency-free fallback for environments without PyYAML. Parse top-level
        # scalar keys and the nested `ui:` string map used by this project. The old
        # fallback stored `ui:` as an empty string, causing seo-audit.py to crash
        # when it tried to compare translated UI keys.
        data = {}
        raw_lines = raw.splitlines()
        for line in raw_lines:
            if line and not line[0].isspace() and ':' in line:
                k, v = line.split(':', 1)
                data[k.strip()] = v.strip().strip("'\"")
        # Read the two nested mappings this audit depends on (`build` and `ui`).
        # Other front-matter fields used by these checks are top-level scalars.
        for section in ('build', 'ui'):
            nested = {}
            in_section = False
            for line in raw_lines:
                if re.match(rf'^{re.escape(section)}:\s*(?:#.*)?$', line):
                    in_section = True
                    continue
                if in_section and line and not line[0].isspace():
                    in_section = False
                if not in_section:
                    continue
                item = re.match(r'^\s{2,}([A-Za-z0-9_-]+):\s*(.*)$', line)
                if item:
                    key, value = item.group(1), item.group(2).strip()
                    nested[key] = value.strip("'\"")
            data[section] = nested
    return data, body, text

def page_lang(path: Path):
    # Active content is organized as content/<language>/<relative-page>.md
    parts = path.parts
    for i, part in enumerate(parts[:-1]):
        if part == 'content' and i + 1 < len(parts) and parts[i + 1] in LANGS:
            return parts[i + 1]
    return 'de'

def is_settings(path: Path):
    return path.parent.name == 'editorial' and path.name.startswith('settings')

def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1]); args=ap.parse_args()
    root=args.root.resolve(); content=root/'content'; errors=[]; warnings=[]
    cfg_path = root/'hugo.toml'
    cfg = cfg_path.read_text(encoding='utf-8') if cfg_path.exists() else ''
    cfg_data = tomllib.loads(cfg) if cfg else {}
    params = cfg_data.get('params', {})
    # Author pages stay noindex until the project explicitly verifies identities and publication permission.
    author_profiles_indexable = bool(params.get('authorProfilesIndexable', False))
    files=list(content.rglob('*.md'))
    by_lang={l:[] for l in LANGS}; groups=collections.defaultdict(dict)
    for p in files:
        if is_settings(p): continue
        lang=page_lang(p)
        fm,body,whole=parse(p)
        render=fm.get('build',{}).get('render') if isinstance(fm.get('build'),dict) else None
        is_author_profile_source = fm.get('type') == 'author'
        # Keep unverified author sources in the six-locale content audit, but never render them.
        if is_author_profile_source:
            if author_profiles_indexable and render == 'never':
                errors.append(f'Author profile must be renderable while authorProfilesIndexable=true: {p.relative_to(root)}')
            elif not author_profiles_indexable and render != 'never':
                errors.append(f'Unverified author profile must use build.render: never: {p.relative_to(root)}')
        if render == 'never' and not is_author_profile_source:
            if p.parent.name!='editorial': errors.append(f'Public content unexpectedly render: never: {p.relative_to(root)}')
            continue
        rel=p.relative_to(content).as_posix()
        parts=Path(rel).parts
        stem=Path(*parts[1:]).with_suffix('').as_posix() if parts[0] in LANGS else Path(rel).with_suffix('').as_posix()
        groups[stem][lang]=p; by_lang[lang].append((p,fm,body,whole))
        for key in ('title','description','seo_title','type'):
            if not fm.get(key): errors.append(f'{p.relative_to(root)} missing {key}')
        # Author pages are intentionally noindex until both their public identity
        # and permission to publish their biography/contribution are verified.
        is_author_profile = fm.get('type') == 'author' or 'authors' in p.relative_to(content).parts
        if is_author_profile:
            if author_profiles_indexable:
                if fm.get('noindex') is True:
                    errors.append(f'Author profile remains noindex while authorProfilesIndexable=true: {p.relative_to(root)}')
                if fm.get('verified') is not True or fm.get('contributor_confirmed') is not True:
                    errors.append(f'Author profile cannot be indexable until identity and contribution are confirmed: {p.relative_to(root)}')
            elif fm.get('noindex') is not True:
                errors.append(f'Unverified author profile must remain noindex: {p.relative_to(root)}')
        elif fm.get('noindex') is True:
            errors.append(f'Public page is noindex: {p.relative_to(root)}')
        if len(str(fm.get('seo_title',''))) > 75: warnings.append(f'Title >75 chars ({len(str(fm.get("seo_title")))}): {p.relative_to(root)}')
        if len(str(fm.get('description',''))) > 180: warnings.append(f'Description >180 chars ({len(str(fm.get("description")))}): {p.relative_to(root)}')
        if len(re.sub(r'\s+',' ',body).strip()) < 300 and p.name not in ('_index.md','_index.en.md','_index.pl.md','_index.es.md','_index.pt.md','_index.ja.md'):
            warnings.append(f'Body <300 chars: {p.relative_to(root)}')
        if 'TODO' in body or 'TBD' in body or '[Kontaktadresse vor Veröffentlichung ergänzen]' in body or '[Ladungsfähige Anschrift vor Veröffentlichung ergänzen]' in body:
            warnings.append(f'Possible release placeholder: {p.relative_to(root)}')
        if re.search(r'(?i)lorem ipsum|dummy data|fake review|demo data', body): warnings.append(f'Suspicious placeholder phrase: {p.relative_to(root)}')
    # Keep the publisher licence reference and supplied contact phone consistent
    # across all six localized legal pages; prevent the superseded Curaçao licence
    # from reappearing in public legal/account-help copy.
    for lang in LANGS:
        legal_path = content / lang / 'legal.md'
        account_help_path = content / lang / 'account-help.md'
        if not legal_path.exists():
            errors.append(f'Missing localized legal page: {legal_path.relative_to(root)}')
            continue
        legal_text = legal_path.read_text(encoding='utf-8')
        for required in ('Beef Gaming plc', 'MGA/CRP/237/2013', 'Licensed',
                         'authorisation.mga.org.mt', 'tel:+49101110278'):
            if required not in legal_text:
                errors.append(f'Legal page missing required publisher/licence/contact detail {required!r}: {legal_path.relative_to(root)}')
        if 'OGL/2024/169/0146' in legal_text:
            errors.append(f'Superseded Curaçao licence reference remains in public legal page: {legal_path.relative_to(root)}')
        if account_help_path.exists():
            account_text = account_help_path.read_text(encoding='utf-8')
            if 'tel:+49101110278' not in account_text:
                errors.append(f'Account-help page missing supplied contact telephone link: {account_help_path.relative_to(root)}')
            if 'OGL/2024/169/0146' in account_text:
                errors.append(f'Superseded Curaçao licence reference remains in public account-help page: {account_help_path.relative_to(root)}')

    print(f'Public Markdown files by language: { {l:len(by_lang[l]) for l in LANGS} }')
    print(f'Logical page groups: {len(groups)}')
    for key, variants in groups.items():
        missing=set(LANGS)-set(variants)
        if missing: errors.append(f'Missing translations {sorted(missing)}: {key}')
    for lang, pages in by_lang.items():
        for key in ('seo_title','description'):
            seen=collections.defaultdict(list)
            for p,fm,body,_ in pages:
                val=str(fm.get(key,'')).strip().lower()
                if val: seen[val].append(p)
            for val,ps in seen.items():
                if len(ps)>1: errors.append(f'Duplicate {key} [{lang}] {val[:70]}: '+', '.join(p.name for p in ps[:5]))
    # Verify relref targets resolve to a source Markdown file in the matching language family.
    all_sources={}
    for p in files:
        if is_settings(p): continue
        rel=p.relative_to(content).as_posix()
        parts=Path(rel).parts
        stem=Path(*parts[1:]).with_suffix('').as_posix() if parts[0] in LANGS else Path(rel).with_suffix('').as_posix()
        lang=page_lang(p)
        all_sources.setdefault(stem,set()).add(lang)
    for p in files:
        if is_settings(p): continue
        txt=p.read_text(encoding='utf-8')
        lang=page_lang(p)
        for target in re.findall(r'\{\{<\s*relref\s+["\']([^"\']+)["\']\s*>\}\}',txt):
            key=target.strip('/')
            if key in ('','.') : continue
            if key not in all_sources and f'{key}/_index' not in all_sources: errors.append(f'Broken relref target {target}: {p.relative_to(root)}')
    # All localized settings must provide the same UI-key vocabulary; obvious shared UI fallbacks are warned.
    settings={}
    for lang in LANGS:
        p=root/'content'/lang/'editorial'/'settings.md'
        if not p.exists(): errors.append(f'Missing settings locale: {p.relative_to(root)}'); continue
        fm,_,_=parse(p); settings[lang]=fm
    if 'de' in settings:
        ref=set((settings['de'].get('ui') or {}).keys())
        for lang,fm in settings.items():
            keys=set((fm.get('ui') or {}).keys())
            if keys!=ref: errors.append(f'UI key mismatch {lang}: missing={sorted(ref-keys)}, extra={sorted(keys-ref)}')
        for lang in LANGS[1:]:
            dui=settings['de'].get('ui',{}); ui=settings.get(lang,{}).get('ui',{})
            # Meaningful text strings left exactly in German are usually translation misses; proper names and common terms are skipped.
            allow={'FAQ','Cookies','Cashback','LinkedIn','Website','Code','Minimum','Maximum','Beef Casino','RTP','SEO','VIP','Live','OK','EUR','USD','BTC','ETH','KYC','URL','JSON-LD'}
            same=[k for k,v in dui.items() if isinstance(v,str) and len(v)>10 and v==ui.get(k) and v not in allow and not re.search(r'^[0-9 ./+→–-]+$',v)]
            if same: warnings.append(f'{lang}: {len(same)} UI strings unchanged from German: {same[:12]}')
    if "defaultContentLanguage = 'de'" not in cfg:
        errors.append("Missing expected Hugo config: defaultContentLanguage = 'de'")
    if params.get('productionReady', False):
        if not params.get('indexingEnabled', False):
            errors.append('productionReady=true requires indexingEnabled=true')
    else:
        if params.get('indexingEnabled', False):
            errors.append('Pre-launch mode must keep indexingEnabled=false')
        if params.get('authorProfilesIndexable', False):
            errors.append('Pre-launch mode must keep authorProfilesIndexable=false')
    if 'baseURL' not in cfg or not re.search(r"baseURL\s*=\s*'https://[^']+'", cfg):
        errors.append('baseURL must be an HTTPS URL in hugo.toml')
    elif 'instantcasino.example' in cfg:
        warnings.append('baseURL is a reserved placeholder; set the confirmed production domain before launch')
    # Report source-only release limits.
    if not any('Hugo build not run' in w for w in warnings):
        warnings.append('Static audit does not execute Hugo; run the production build and inspect generated HTML before deploy.')
    print('\nWarnings:')
    for w in warnings: print(' - '+w)
    print('\nErrors:')
    for e in errors: print(' - '+e)
    print('\nRESULT:', 'FAIL' if errors else 'PASS (static checks only)')
    return 1 if errors else 0
if __name__=='__main__': raise SystemExit(main())
