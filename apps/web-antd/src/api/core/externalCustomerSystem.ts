import { requestClient } from '#/api/request';

enum Api {
  modiflyNickName = '/externalCustomerSystem/modiflyNickName',
  modiflyHeadImage = '/externalCustomerSystem/modiflyHeadImage',
  modiflySignature = '/externalCustomerSystem/modiflySignature',
}

interface ModifyNickNameParams {
  uid: string;
  nickName: string;
}

interface ModifyHeadImageParams {
  uid: string;
  imageFileUrl: string;
}

interface ModifySignatureParams {
  uid: string;
  signature: string;
}

export async function modiflyNickName(params: ModifyNickNameParams) {
  return requestClient.post(Api.modiflyNickName, params);
}

export async function modiflyHeadImage(params: ModifyHeadImageParams) {
  console.log('modiflyHeadImage', params);
  return requestClient.post(Api.modiflyHeadImage, params);
}

export async function modiflySignature(params: ModifySignatureParams) {
  return requestClient.post(Api.modiflySignature, params);
}
