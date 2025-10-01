import { requestClient } from '#/api/request';

export namespace GlobalStatisticApi {
  /** 群发回复统计接口参数 */
  export interface BatchMsgReplyBIParams {
    ids: number[];
    data: number[];
  }

  /** 统计接口返回值 */
  export interface StatisticResult {
    success: boolean;
    data: any;
    message?: string;
  }

  export interface ReplyCountBIParams {
    date: string;
  }

  export interface ReplyLteBIParams {
    date: string;
    lte: number;
  }
}

/**
 * 获取账号统计数据
 */
export async function getAccountBIApi() {
  return requestClient.post<GlobalStatisticApi.StatisticResult>(
    '/globalStatistic/accoutBI',
  );
}

/**
 * 获取群发统计数据
 */
export async function getBatchSendBIApi() {
  return requestClient.post<GlobalStatisticApi.StatisticResult>(
    '/globalStatistic/batchSendBI',
  );
}

/**
 * 更新群发回复统计
 */
export async function updateBatchMsgReplyBIApi() {
  return requestClient.post<GlobalStatisticApi.StatisticResult>(
    '/globalStatistic/updateBatchMsgReplyBI',
  );
}

/**
 * 获取群发回复统计数据
 */
export async function getBatchMsgReplyBIApi(
  data: GlobalStatisticApi.BatchMsgReplyBIParams,
) {
  return requestClient.post<GlobalStatisticApi.StatisticResult>(
    '/globalStatistic/batchMsgReplyBI',
    data,
  );
}

/**
 * 获取账号地区分布数据
 */
export async function getAcountAreaCodeApi() {
  return requestClient.post<GlobalStatisticApi.StatisticResult>(
    '/globalStatistic/accoutAreaCode',
  );
}

// 某日回复总量
export async function getReplyCountBIApi(
  params: GlobalStatisticApi.ReplyCountBIParams,
) {
  return requestClient.post<GlobalStatisticApi.StatisticResult>(
    '/globalStatistic/replyCountBI',
    params,
  );
}

// 某日回复总量
export async function getReplyLteBIApi(
  params: GlobalStatisticApi.ReplyLteBIParams,
) {
  return requestClient.post<GlobalStatisticApi.StatisticResult>(
    '/globalStatistic/replyLteBI',
    params,
  );
}
