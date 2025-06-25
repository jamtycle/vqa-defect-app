interface GraphQLQuery {
    query: string;
    operation_name?: string;
    variables?: string;
    extensions?: string;
}

interface GQLEdge<T = Record<string, unknown>> {
    node: T;
    cursor?: string;
}

interface GraphQLValue<T = Record<string, unknown>> {
    edges: GQLEdge<T>[];
    records: GQLEdge<T>[];
    pageInfo: {
        startCursor: string;
        endCursor: string;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}

const executeGQL = async <T extends string, U = GraphQLValue<Record<string, unknown>>>(_gql: GraphQLQuery): Promise<U> => {
    const res = await fetch(`${import.meta.env.VITE_CLIENT_API_URL}/graphql`, {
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
};

export { type GraphQLQuery, type GraphQLValue, type GQLEdge, executeGQL };
