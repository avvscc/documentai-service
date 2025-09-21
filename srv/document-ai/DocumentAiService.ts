import axios, { AxiosInstance } from "axios";
import FormData from "form-data";
import { fileTypeFromBuffer } from "file-type";
import { IAuthenticationService } from "../authentication/IAuthenticationService";
import { IDocumentAiService } from "./IDocumentAiService";
import { AXIOS_TIMEOUT_MS, DOCUMENT_JOBS_URL } from "../constants";
import { ExtractionOptions } from "./ExtractionOptions";
import { JobResponse } from "./JobResponse";
import { ExtractionJobStatus } from "./ExtractionJobStatus";

export class DocumentAiService implements IDocumentAiService {
    private http: AxiosInstance;
    private jobsUrl: string;
    private auth: IAuthenticationService;

    constructor(auth: IAuthenticationService, jobsUrl: string = DOCUMENT_JOBS_URL) {
        this.auth = auth;
        this.jobsUrl = jobsUrl;
        this.http = axios.create({ timeout: AXIOS_TIMEOUT_MS });
    }

    /** @inheritdoc */
    async createJobFromBase64(base64: string, options: ExtractionOptions): Promise<string> {
        const token = await this.auth.getBearerToken();


        const buffer = Buffer.from(base64, "base64");
        const detected = await fileTypeFromBuffer(buffer);
        const ext = detected?.ext ?? "bin";
        const mime = detected?.mime ?? "application/octet-stream";
        const ts = new Date().toISOString().replace(/[-:T]/g, "").split(".")[0];
        const filename = `${ext}_${ts}.${ext}`;


        const form = new FormData();
        form.append("file", buffer, { filename, contentType: mime });
        form.append("options", JSON.stringify(options));


        const res = await this.http.post(this.jobsUrl, form, {
            headers: { Authorization: `Bearer ${token}`, ...form.getHeaders() },
            maxContentLength: Infinity,
            maxBodyLength: Infinity,
        });


        const id = res.data?.id as string | undefined;
        if (!id) throw new Error("DocumentAiService: job id missing in response");
        return id;
    }


    /** @inheritdoc */
    async getJob(jobId: string): Promise<JobResponse> {
        const token = await this.auth.getBearerToken();
        const res = await this.http.get(`${this.jobsUrl}/${jobId}`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        return res.data as JobResponse;
    }

    /** @inheritdoc */
    async getStatus(jobId: string): Promise<ExtractionJobStatus> {
        const job = await this.getJob(jobId);
        const s = job.status as string;
        if (s === ExtractionJobStatus.DONE) return ExtractionJobStatus.DONE;
        if (s === ExtractionJobStatus.PENDING) return ExtractionJobStatus.PENDING;
        return ExtractionJobStatus.ERROR;
    }

    /** @inheritdoc */
    async waitForCompletion(jobId: string, intervalMs = 5000, timeoutMs = AXIOS_TIMEOUT_MS): Promise<JobResponse> {
        const started = Date.now();
        while (true) {
            const job = await this.getJob(jobId);
            if (job.status !== ExtractionJobStatus.PENDING) return job;
            if (Date.now() - started > timeoutMs) throw new Error("DocumentAiService: polling timed out");
            await new Promise((r) => setTimeout(r, intervalMs));
        }
    }
}