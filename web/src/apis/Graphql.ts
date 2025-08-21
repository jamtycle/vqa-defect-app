interface GraphQLQuery {
  query: string;
  operation_name?: string;
  variables?: string;
  extensions?: string;
}

interface GQLEdge<T = any> {
  node: T;
  cursor?: string;
}

interface GraphQLValue<T = any> {
  edges: GQLEdge<T>[];
  records: GQLEdge<T>[];
  pageInfo: {
    startCursor: string;
    endCursor: string;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

// Mock data for development
const createMockResponse = (): GraphQLValue => ({
  edges: [],
  records: [],
  pageInfo: {
    startCursor: "",
    endCursor: "",
    hasNextPage: false,
    hasPreviousPage: false,
  },
});

const executeGQL = async <T extends string>(
  _gql: GraphQLQuery
): Promise<GraphQLValue> => {
  // Check if we're in development mode and no backend is available
  const isDevelopment = (import.meta as any).env?.MODE !== "production";
  const useApiEndpoint = (import.meta as any).env?.VITE_USE_API === "true";

  if (isDevelopment && !useApiEndpoint) {
    // Return mock data for development
    console.warn(
      "Using mock GraphQL data - set VITE_USE_API=true to use real API"
    );
    return new Promise((resolve) => {
      setTimeout(() => resolve(createMockResponse()), 100);
    });
  }

  // Real API call (only when explicitly enabled or in production)
  try {
    const url =
      (import.meta as any).env?.VITE_GRAPHQL_URL ||
      `http://localhost:8000/graphql`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(_gql),
    });

    if (!res.ok) throw new Error("GQL endpoint returned an error");

    const { data, errors } = await res.json();
    if (errors) throw new Error(JSON.stringify(errors));

    const key = Object.keys(data)[0] as T;
    return data[key];
  } catch (error) {
    console.error("GraphQL API Error:", error);

    // Fallback to mock data if API fails
    if (isDevelopment) {
      console.warn("API failed, falling back to mock data");
      return createMockResponse();
    }

    throw error;
  }
};

export { type GraphQLQuery, type GraphQLValue, type GQLEdge, executeGQL };
