// Connexion à la boutique Shopify, par l'API Storefront (lecture seule : produits et
// collections). L'adresse de la boutique et le jeton viennent de .env.local (voir
// .env.local : VITE_SHOPIFY_STORE_DOMAIN et VITE_SHOPIFY_STOREFRONT_TOKEN). Le jeton
// Storefront est fait pour être public : il ne permet que de lire le catalogue.
const domain = import.meta.env.VITE_SHOPIFY_STORE_DOMAIN;
const token = import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN;

// Envoie une requête GraphQL à l'API Storefront et renvoie `data`.
async function shopifyFetch(query) {
  if (!domain || !token) {
    throw new Error("Shopify n'est pas configuré (voir .env.local).");
  }

  const response = await fetch(`https://${domain}/api/2026-10/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    throw new Error(`Erreur Shopify : ${response.status}`);
  }

  const result = await response.json();

  if (result.errors) {
    throw new Error(JSON.stringify(result.errors));
  }

  return result.data;
}

// Test de connexion : les 5 premiers produits, avec leur identifiant et leur titre.
export async function getProducts() {
  const data = await shopifyFetch(`
    query {
      products(first: 5) {
        nodes {
          id
          title
        }
      }
    }
  `);

  return data.products.nodes;
}

// Les catégories (collections) et leurs produits, avec tout ce que la section Shop affiche.
const COLLECTIONS_QUERY = `
  query {
    collections(first: 10) {
      nodes {
        id
        handle
        title
        products(first: 20) {
          nodes {
            id
            handle
            title
            description
            availableForSale
            priceRange {
              minVariantPrice {
                amount
                currencyCode
              }
            }
            options {
              name
              values
            }
            images(first: 5) {
              nodes {
                url
                altText
              }
            }
          }
        }
      }
    }
  }
`;

export async function getCollections() {
  const data = await shopifyFetch(COLLECTIONS_QUERY);

  // Shopify range les listes dans `nodes` ; le site, lui, attend de simples tableaux
  // (voir data/shop.js).
  return data.collections.nodes.map((collection) => ({
    ...collection,
    products: collection.products.nodes.map((product) => ({
      ...product,
      images: product.images.nodes,
    })),
  }));
}
