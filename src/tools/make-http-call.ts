async function makeHttpCall<T>(url: string): Promise<T | null> {
  const headers = {
    Accept: "application/json",
  };

  try {
    const response = await fetch(url, { headers });

    if (!response.ok) {
      throw new Error(`HTTP Error! status: ${response.status}`);
    }

    return (await response.json()) as T;
  }
  catch (error) {
    console.error("Error making an API request: ", error);
    return null;
  }
}

export default makeHttpCall;
