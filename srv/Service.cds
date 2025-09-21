@cds.server.body_parser.limit: '10mb'
service Service {
    action extract(data: LargeBinary) returns LargeString;
}
