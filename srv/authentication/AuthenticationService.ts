import axios, { AxiosInstance } from "axios";
import { AXIOS_TIMEOUT_MS, CLIENT_ID, CLIENT_SECRET, LOGIN_URL } from "../constants";
import { IAuthenticationService } from "./IAuthenticationService";

export class AuthenticationService implements IAuthenticationService {
    private http: AxiosInstance;
    private clientId: string;
    private clientSecret: string;
    private loginUrl: string;


    constructor(
        loginUrl: string = LOGIN_URL,
        clientId: string = CLIENT_ID,
        clientSecret: string = CLIENT_SECRET
    ) {
        this.loginUrl = loginUrl;
        this.clientId = clientId;
        this.clientSecret = clientSecret;
        this.http = axios.create({ timeout: AXIOS_TIMEOUT_MS });
    }


    /** @inheritdoc */
    async getBearerToken(): Promise<string> {
        const params = new URLSearchParams();
        params.append("grant_type", "client_credentials");


        const res = await this.http.post(this.loginUrl, params, {
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            auth: { username: this.clientId, password: this.clientSecret },
        });


        const token = res.data?.access_token as string | undefined;
        if (!token) throw new Error("AuthenticationService: access_token missing in response");
        return token;
    }
}