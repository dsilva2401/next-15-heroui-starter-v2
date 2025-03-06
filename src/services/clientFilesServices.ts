import axios from "axios";

export async function uploadFileFromClient ({ file, isPublic }: { file: File, isPublic: boolean }): Promise<{ fileUrl: string, fileId: string }> {
  const { data } = await axios.get(`/api/files/presigned-url`, {
    params: {
      isPublic,
      fileData: encodeURIComponent(JSON.stringify({
        name: file?.name,
        type: file?.type,
        size: file?.size
      }))
    }
  });
  await fetch(data.signedUrl, {
    method: 'PUT',
    body: new File([file], data.newFileName, {
      type: file.type,
      lastModified: file.lastModified,
    }),
    headers: { 'Content-Type': file.type }
  });
  return {
    fileId: data.fileId,
    fileUrl: data.fileUrl
  }
}

export async function removeFileFromClient ({ fileId }: { fileId: string }) {
  const { data } = await axios.delete(`/api/file/${fileId}`);
  return data
}

export async function updateFileContent ({ fileId, contentBase64, mimeType }: { fileId: string, contentBase64: string, mimeType?: string }) {
  const { data } = await axios.put(`/api/file/${fileId}/content`, {
    contentBase64,
    mimeType
  });
  return data
}

export async function getFileData ({ fileId }: { fileId: string }) {
  const { data } = await axios.get(`/api/file/${fileId}`);
  return data
}

export async function replaceFileFromClient ({ fileId, file }: { fileId: string, file: File }) {
  const fileData = await getFileData({ fileId });
  await removeFileFromClient({ fileId });
  return uploadFileFromClient({ file, isPublic: fileData.isPublic });
}