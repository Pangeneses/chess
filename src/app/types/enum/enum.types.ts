export enum RoleEnum {
  Guest = 'Guest',
  Baphomet = 'Baphomet',
}

export enum CategoryEnum {
  Highlight = 'Highlight',
  Couture = 'Couture',
  Fashion = 'Fashion',
  Fragrance = 'Fragrance',
  Jewellery = 'Jewellery',
  Furniture = 'Furniture',
  Menu = 'Menu',
}

export enum HighlightEnum {
  All = 'All',
}

export enum CoutureEnum {
  All = 'All',
  Toys = 'Toys',
  Collectibles = 'Collectibles',
  Accessories = 'Accessories',
  Festive = 'Festive',
}

export enum FashionEnum {
  All = 'All',
  Tops = 'Tops',
  Bottoms = 'Bottoms',
  Dresses = 'Dresses',
  Suits = 'Suits',
  Hats = 'Hat',
  Shoes = 'Shoes',
}

export enum FragranceEnum {
  All = 'All',
  Sweet = 'Sweet',
  Flowery = 'Flowery',
  Savory = 'Savory',
  Robust = 'Robust',
  Spicy = 'Spicy',
  Homely = 'Homely',
}

export enum JewelleryEnum {
  All = 'All',
  Necklaces = 'Necklaces',
  Rings = 'Rings',
  Earrings = 'Earrings',
  Bracelets = 'Bracelets',
  Watches = 'Watches',
  Glasses = 'Glasses',
  Other = 'Other',
}

export enum FurnitureEnum {
  All = 'All',
  Chairs = 'Chairs',
  Sofas = 'Sofas',
  Tables = 'Tables',
  Desks = 'Desks',
  Armoirs = 'Armoirs',
  Cabinets = 'Cabinets',
  Art = 'Art',
  Accessories = 'Accessories',
}

export enum MenuEnum {
  All = 'All',
  Soup = 'Soup',
  Salad = 'Salad',
  Appies = 'Appies',
  Mains = 'Mains',
  Casseroles = 'Casseroles',
  Drinks = 'Drinks',
  Desserts = 'Desserts',
}

export type SubcategoryEnum =
  | HighlightEnum
  | CoutureEnum
  | FashionEnum
  | FragranceEnum
  | JewelleryEnum
  | FurnitureEnum
  | MenuEnum;

export type CategoryFilter = {
  category: CategoryEnum;
  subcategory: SubcategoryEnum;
};
