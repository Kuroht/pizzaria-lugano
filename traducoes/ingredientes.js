// Translations of everything that comes from menu-data.js: ingredients, pizza groups,
// supplement groups and the one pizza name that needs explaining.
// The Portuguese name is the key; Portuguese itself needs no entry.
// To add a language: add its code here and in textos.js (and to LANGUAGES in idioma.js).

const ingredientTranslations = {
  "molho de tomate": { en: "tomato sauce", es: "salsa de tomate", it: "salsa di pomodoro", fr: "sauce tomate" },
  "mozzarella": { en: "mozzarella", es: "mozzarella", it: "mozzarella", fr: "mozzarella" },
  "fiambre": { en: "ham", es: "jamón cocido", it: "prosciutto cotto", fr: "jambon blanc" },
  "presunto": { en: "cured ham", es: "jamón serrano", it: "prosciutto crudo", fr: "jambon cru" },
  "orégãos": { en: "oregano", es: "orégano", it: "origano", fr: "origan" },
  "cogumelos": { en: "mushrooms", es: "champiñones", it: "funghi", fr: "champignons" },
  "pimentos": { en: "peppers", es: "pimientos", it: "peperoni", fr: "poivrons" },
  "alcachofra": { en: "artichoke", es: "alcachofa", it: "carciofi", fr: "artichaut" },
  "alcachofras": { en: "artichokes", es: "alcachofas", it: "carciofi", fr: "artichauts" },
  "cebola": { en: "onion", es: "cebolla", it: "cipolla", fr: "oignon" },
  "atum": { en: "tuna", es: "atún", it: "tonno", fr: "thon" },
  "azeitonas": { en: "olives", es: "aceitunas", it: "olive", fr: "olives" },
  "marisco variado": { en: "mixed seafood", es: "marisco variado", it: "frutti di mare misti", fr: "fruits de mer variés" },
  "chouriço": { en: "chouriço sausage", es: "chorizo", it: "chorizo", fr: "chorizo" },
  "chouriço picante": { en: "spicy chouriço sausage", es: "chorizo picante", it: "chorizo piccante", fr: "chorizo piquant" },
  "bacon": { en: "bacon", es: "bacon", it: "pancetta affumicata", fr: "bacon" },
  "ovo": { en: "egg", es: "huevo", it: "uovo", fr: "œuf" },
  "natas": { en: "cream", es: "nata", it: "panna", fr: "crème" },
  "rúcula fresca": { en: "fresh rocket", es: "rúcula fresca", it: "rucola fresca", fr: "roquette fraîche" },
  "miolo de camarão": { en: "peeled prawns", es: "gambas peladas", it: "gamberetti sgusciati", fr: "crevettes décortiquées" },
  "ananás": { en: "pineapple", es: "piña", it: "ananas", fr: "ananas" },
  "curgete": { en: "courgette", es: "calabacín", it: "zucchine", fr: "courgette" },
  "cenoura": { en: "carrot", es: "zanahoria", it: "carota", fr: "carotte" },
  "4 qualidades de queijo": { en: "four cheeses", es: "cuatro quesos", it: "quattro formaggi", fr: "quatre fromages" },
  "quatro queijos": { en: "four cheeses", es: "cuatro quesos", it: "quattro formaggi", fr: "quatre fromages" },
  "pêssego": { en: "peach", es: "melocotón", it: "pesca", fr: "pêche" },
  "linguiça": { en: "linguiça sausage", es: "longaniza", it: "salsiccia", fr: "saucisse linguiça" },
  "linguiça caseira": { en: "homemade linguiça", es: "longaniza casera", it: "salsiccia casereccia", fr: "linguiça maison" },
  "frango": { en: "chicken", es: "pollo", it: "pollo", fr: "poulet" },
  "gorgonzola": { en: "gorgonzola", es: "gorgonzola", it: "gorgonzola", fr: "gorgonzola" },
  "carne de bife": { en: "beef", es: "ternera", it: "manzo", fr: "bœuf" },
  "milho": { en: "sweetcorn", es: "maíz", it: "mais", fr: "maïs" },
  "lagosta": { en: "lobster", es: "langosta", it: "aragosta", fr: "homard" },
  "salsicha": { en: "sausage", es: "salchicha", it: "würstel", fr: "saucisse" },
  "carne de hambúrguer": { en: "minced beef", es: "carne picada", it: "carne macinata", fr: "viande hachée" },
  "queijo": { en: "cheese", es: "queso", it: "formaggio", fr: "fromage" },
  "anchovas": { en: "anchovies", es: "anchoas", it: "acciughe", fr: "anchois" },
  "delícias de lagosta": { en: "lobster-flavoured surimi", es: "surimi sabor langosta", it: "surimi all'aragosta", fr: "surimi saveur homard" },
  "delícias do mar": { en: "surimi sticks", es: "palitos de surimi", it: "bastoncini di surimi", fr: "bâtonnets de surimi" },
  "tomate fresco": { en: "fresh tomato", es: "tomate fresco", it: "pomodoro fresco", fr: "tomate fraîche" },
  "massa dupla": { en: "double dough", es: "masa doble", it: "doppio impasto", fr: "double pâte" },
};

// Pizza groups, by their id in menuCategories (menu-data.js).
const categoryTranslations = {
  especiais: { en: "House specials", es: "Especialidades de la casa", it: "Specialità della casa", fr: "Spécialités de la maison" },
  classicas: { en: "Classics", es: "Clásicas", it: "Classiche", fr: "Classiques" },
  carne: { en: "With meat", es: "Con carne", it: "Con carne", fr: "Avec viande" },
  peixe: { en: "Fish & seafood", es: "Pescado y marisco", it: "Pesce e frutti di mare", fr: "Poisson et fruits de mer" },
  vegetarianas: { en: "Vegetarian", es: "Vegetarianas", it: "Vegetariane", fr: "Végétariennes" },
};

// Supplement groups, by their Portuguese name in extraList (menu-data.js).
const extraGroupTranslations = {
  "Carnes e enchidos": { en: "Meat & sausages", es: "Carnes y embutidos", it: "Carni e salumi", fr: "Viandes et charcuterie" },
  "Queijos": { en: "Cheeses", es: "Quesos", it: "Formaggi", fr: "Fromages" },
  "Molhos": { en: "Sauces", es: "Salsas", it: "Salse", fr: "Sauces" },
  "Peixes": { en: "Fish", es: "Pescado", it: "Pesce", fr: "Poisson" },
  "Frutas e vegetais": { en: "Fruit & vegetables", es: "Frutas y verduras", it: "Frutta e verdura", fr: "Fruits et légumes" },
  "Outros": { en: "Others", es: "Otros", it: "Altri", fr: "Autres" },
  "Massa": { en: "Dough", es: "Masa", it: "Impasto", fr: "Pâte" },
};

// Pizza names stay as they are (they're names), except where the Portuguese explains something.
const pizzaNameTranslations = {
  "Calzone (pizza fechada)": { en: "Calzone (folded pizza)", es: "Calzone (pizza cerrada)", it: "Calzone (pizza chiusa)", fr: "Calzone (pizza fermée)" },
};
