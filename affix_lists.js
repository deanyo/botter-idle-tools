// What an item can roll. The browser twin of AffixSystem.list_for: an item with no affix_pool of
// its own uses its type's list plus the themes named by its flavour tags and damage type.
window.AffixLists = {
  // AffixSystem.implicit_rarity as a tier index: a built-in ordinary stat stops one step above the item's tier.
  builtInTier(item, affix, rarityIndices) {
    const index = rarityIndices[item.rarity] || 0;
    return affix.family === 'generic' ? Math.min(index, item.item_tier ?? 5) : index;
  },
  listFor(item, doc, affixById) {
    if (item.affix_pool && Object.keys(item.affix_pool).length) return item.affix_pool;
    const out = {...(doc.lists[doc.types[item.base_type] || item.slot] || {})};
    if (!Object.keys(out).length) return out;
    const names = [...(item.flavor_tags || []), item.damage_type].filter(n => Object.hasOwn(doc.themes, n));
    const keep = new Set(names.flatMap(n => Object.keys(doc.themes[n].adds)));
    if (names.some(n => doc.themes[n].element)) for (const theme of Object.values(doc.themes)) {
      if (theme.element || (item.slot === 'weapon' && theme.weapon_element)) for (const id of Object.keys(theme.adds)) if (!keep.has(id) && !id.endsWith('_resist')) delete out[id];
    }
    for (const n of names) for (const [id, w] of Object.entries(doc.themes[n].adds)) {
      if (affixById.get(id).applies_to.includes(item.slot)) out[id] = Math.max(out[id] || 0, w);
    }
    return out;
  },
};
