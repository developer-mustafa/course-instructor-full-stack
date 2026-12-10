import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

function storage() {
  const { STORAGE_BUCKET,STORAGE_REGION,STORAGE_ENDPOINT,STORAGE_ACCESS_KEY,STORAGE_SECRET_KEY }=process.env;
  if(!STORAGE_BUCKET || !STORAGE_REGION || !STORAGE_ACCESS_KEY || !STORAGE_SECRET_KEY) throw new Error("Private storage is not configured");
  return {bucket:STORAGE_BUCKET,client:new S3Client({
    region:STORAGE_REGION,endpoint:STORAGE_ENDPOINT || undefined,forcePathStyle:!!STORAGE_ENDPOINT,
    credentials:{accessKeyId:STORAGE_ACCESS_KEY,secretAccessKey:STORAGE_SECRET_KEY},
  })};
}
const allowed:Record<string,string>={pdf:"application/pdf",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation"};

export async function uploadDocument(key:string,file:File) {
  const extension=file.name.split(".").at(-1)?.toLowerCase() ?? "";
  const contentType=allowed[extension];
  if(!contentType || file.size<5 || file.size>4_000_000) throw new Error("Unsupported document");
  const bytes=Buffer.from(await file.arrayBuffer());
  const valid=extension==="pdf"?bytes.subarray(0,5).toString("ascii")==="%PDF-":bytes.readUInt32BE(0)===0x504b0304;
  if(!valid) throw new Error("Invalid document format");
  const {bucket,client}=storage();
  await client.send(new PutObjectCommand({Bucket:bucket,Key:key,Body:bytes,ContentType:contentType}));
}

export async function downloadDocument(key:string) {
  const {bucket,client}=storage();
  const object=await client.send(new GetObjectCommand({Bucket:bucket,Key:key}));
  return object.Body?.transformToWebStream();
}

export async function removeDocument(key:string) {
  const {bucket,client}=storage();
  await client.send(new DeleteObjectCommand({Bucket:bucket,Key:key}));
}
