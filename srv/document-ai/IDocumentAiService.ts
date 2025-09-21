import { ExtractionJobStatus } from "./ExtractionJobStatus";
import { ExtractionOptions } from "./ExtractionOptions";
import { JobResponse } from "./JobResponse";

export interface IDocumentAiService {
    /**
    * Creates a new extraction job from a Base64-encoded file and returns the Job ID.
    */
    createJobFromBase64(base64: string, options: ExtractionOptions): Promise<string>;


    /** Returns the raw job payload from DOX. */
    getJob(jobId: string): Promise<JobResponse>;


    /** Maps DOX job status to ExtractionJobStatus. */
    getStatus(jobId: string): Promise<ExtractionJobStatus>;


    /** Polls until job leaves PENDING; returns the final JobResponse. */
    waitForCompletion(jobId: string, intervalMs?: number, timeoutMs?: number): Promise<JobResponse>;
}