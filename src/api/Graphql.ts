interface GraphQLQuery {
    query: string;
    operation_name?: string;
    variables?: string;
    extensions?: string;
}

interface GQLEdge<T = unknown> {
    node: T;
    cursor?: string;
}

interface GraphQLValue<T = unknown> {
    edges: GQLEdge<T>[];
    records: GQLEdge<T>[];
    pageInfo: {
        startCursor: string;
        endCursor: string;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}

const executeGQL = async <T extends string, U = unknown>(_gql: GraphQLQuery): Promise<GraphQLValue<U>> => {
    const res = await fetch(`${import.meta.env.VITE_API_URL}:8001/graphql`, {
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
