import { Request, Service } from '@sap/cds';
import {
    EXTRACTION_OPTION_SCHEMA_NAME,
    EXTRACTION_OPTION_CLIENT_ID,
    EXTRACTION_OPTION_SCHEMA_VERSION,
    EXTRACTION_OPTION_DOCUMENT_TYPE,
    EXTRACT_ACTION_NAME,
} from './constants';
import { ExtractionOptions } from './document-ai/ExtractionOptions';
import { AuthenticationService } from './authentication/AuthenticationService';
import { DocumentAiService } from './document-ai/DocumentAiService';

export = (service: Service) => {

    const authenticationService = new AuthenticationService();
    const documentAiService = new DocumentAiService(authenticationService);

    service.on(EXTRACT_ACTION_NAME, async (req: Request) => {
        const base64Document: string = req.data.data;

        const options: ExtractionOptions = {
            schemaName: req.data.schemaName || EXTRACTION_OPTION_SCHEMA_NAME,
            clientId: EXTRACTION_OPTION_CLIENT_ID,
            schemaVersion: req.data.schemaVersion || EXTRACTION_OPTION_SCHEMA_VERSION,
            documentType: req.data.documentType || EXTRACTION_OPTION_DOCUMENT_TYPE,
        };

        const jobId = await documentAiService.createJobFromBase64(base64Document, options);
        const jobResult = await documentAiService.waitForCompletion(jobId);

        return jobResult;
    });

}