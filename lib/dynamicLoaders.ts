// lib/dynamicLoaders.ts
export async function loadD3() {
  return await import('d3');
}

export async function loadThree() {
  return await import('three');
}
