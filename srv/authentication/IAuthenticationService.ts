export interface IAuthenticationService {
    /**
    * Fetches a short‑lived Bearer token using client credentials.
    * @throws Error when the token endpoint responds with a non-2xx status.
    */
    getBearerToken(): Promise<string>;
}