async function fetchModel(url) {
  const response = await fetch(url, {
    credentials: 'include', // <-- Mang theo Cookie session lên Server
  });

  if (!response.ok) {
    throw new Error(`HTTP Error: ${response.status}`);
  }

  return response.json();
}

export default fetchModel;