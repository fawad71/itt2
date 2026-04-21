export interface AuthedUser {
    id: string;
    email: string;
    username: string;
    displayName: string | null;
}
export declare const CurrentUser: (...dataOrPipes: unknown[]) => ParameterDecorator;
