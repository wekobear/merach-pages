import { accessoryOption, ADDON_CATALOG, type Accessory, type AccessoryOption } from './data.ts';

export interface AccessoryChoice {
  skuId: string;
  quantity: number;
}
export type AccessorySelection = Partial<Record<string, AccessoryChoice>>;

// Each choice points to a real SKU with all other attributes held constant.
export function accessoryGroups(item: Accessory, sku: AccessoryOption) {
  if (!item.alternatives?.length) return [];
  const options = [item, ...item.alternatives];
  const attributes = sku.attributes;
  if (!attributes) {
    return [{
      name: item.optionLabel ?? 'Option',
      choices: options.map(option => ({ id: option.id, label: option.note ?? '' })),
    }];
  }
  const keys = Object.keys(attributes);
  return keys.map(name => {
    const choices = options.flatMap(option => {
      const values = option.attributes;
      if (!values || !values[name]) return [];
      if (keys.some(key => key !== name && values[key] !== attributes[key])) return [];
      return [{ id: option.id, label: values[name] }];
    });
    if (name === 'Weight') choices.sort((a, b) => parseFloat(a.label) - parseFloat(b.label));
    return { name, choices };
  });
}

// Both the dialog draft and the confirmed order use one line per product.
export function selectedAccessories(selection: AccessorySelection) {
  return ADDON_CATALOG.flatMap(item => {
    const choice = selection[item.id];
    if (!choice) return [];
    const sku = accessoryOption(item, choice.skuId);
    return [{ item, sku, price: sku.price, note: sku.note, quantity: choice.quantity }];
  });
}

export function addOnLabel(lines: readonly { quantity: number }[]) {
  const units = lines.reduce((sum, line) => sum + line.quantity, 0);
  return `${units} add-on${units === 1 ? '' : 's'}`;
}
