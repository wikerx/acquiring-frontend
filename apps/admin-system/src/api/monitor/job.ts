import type { CommonResult } from '@acquiring/shared';
import { unwrapResult } from '@acquiring/shared';
import { http } from '@/api/http';

export interface JobTaskRow {
    id: number;
    jobCode: string;
    jobName: string;
    jobGroup: string;
    handlerCode: string;
    cronExpression?: string;
    schedulerMode: string;
    triggerMode: string;
    executeMode: string;
    routeStrategy?: string;
    misfireStrategy: string;
    timeoutSeconds: number;
    retryCount: number;
    retryIntervalSeconds: number;
    allowConcurrent: number;
    params?: string;
    status: string;
    description?: string;
    nextTriggerTime?: string;
    lastTriggerTime?: string;
    lastRunStatus?: string;
}

export interface JobTaskQuery {
    pageNo?: number;
    pageSize?: number;
    jobCode?: string;
    jobName?: string;
    jobGroup?: string;
    handlerCode?: string;
    status?: string;
}

export interface PageResult<T> {
    total: number;
    pageNo: number;
    pageSize: number;
    pages: number;
    records: T[];
}

export interface JobHandlerOption {
    handlerCode: string;
    handlerName: string;
    jobGroup: string;
    executeMode: 'SYNC' | 'ASYNC';
    description?: string;
    allowManualTrigger?: boolean;
    allowConcurrent?: boolean;
}

export interface JobTaskEditRequest {
    jobCode: string;
    jobName: string;
    jobGroup: string;
    handlerCode: string;
    cronExpression?: string;
    schedulerMode: 'STANDALONE' | 'DISTRIBUTED';
    triggerMode: 'CRON' | 'MANUAL';
    misfireStrategy: 'IGNORE' | 'FIRE_ONCE';
    timeoutSeconds: number;
    retryCount: number;
    retryIntervalSeconds: number;
    allowConcurrent: number;
    params?: string;
    description?: string;
}

export interface JobTaskSaveRequest extends JobTaskEditRequest {
    status: 'ENABLED' | 'DISABLED';
}

export interface JobManualTriggerRequest {
    paramsJson?: string;
}

/** 单个自然日的任务执行终态数量。 */
export interface JobExecutionTrendPoint {
    date: string;
    successCount: number;
    failedCount: number;
}

/** 最近七个自然日的任务执行终态趋势。 */
export interface JobExecutionTrendResponse {
    startDate: string;
    endDate: string;
    points: JobExecutionTrendPoint[];
}

export async function getJobHandlers(): Promise<JobHandlerOption[]> {
    const result = await http.get<CommonResult<JobHandlerOption[]>>('/admin/monitor/job/handlers');
    return unwrapResult(result.data);
}

export async function searchJobs(payload: JobTaskQuery): Promise<PageResult<JobTaskRow>> {
    const result = await http.post<CommonResult<PageResult<JobTaskRow>>>('/admin/monitor/job/search', payload);
    return unwrapResult(result.data);
}

/** 查询最近七个自然日的任务执行成功和失败终态数量。 */
export async function getJobExecutionTrend(): Promise<JobExecutionTrendResponse> {
    const result = await http.get<CommonResult<JobExecutionTrendResponse>>('/admin/monitor/job/trend');
    return unwrapResult(result.data);
}

export async function createJob(payload: JobTaskSaveRequest): Promise<JobTaskRow> {
    const result = await http.post<CommonResult<JobTaskRow>>('/admin/monitor/job', payload);
    return unwrapResult(result.data);
}

export async function updateJob(taskId: number, payload: JobTaskEditRequest): Promise<JobTaskRow> {
    const result = await http.put<CommonResult<JobTaskRow>>(`/admin/monitor/job/${taskId}`, payload);
    return unwrapResult(result.data);
}

export async function changeJobStatus(taskId: number, status: 'ENABLED' | 'DISABLED'): Promise<JobTaskRow> {
    const result = await http.put<CommonResult<JobTaskRow>>(`/admin/monitor/job/${taskId}/status`, null, {
        params: { status },
    });
    return unwrapResult(result.data);
}

export async function triggerJob(taskId: number, payload: JobManualTriggerRequest): Promise<string> {
    const result = await http.post<CommonResult<string>>(`/admin/monitor/job/${taskId}/trigger`, payload);
    return unwrapResult(result.data);
}

export async function deleteJob(taskId: number): Promise<void> {
    const result = await http.delete<CommonResult<void>>(`/admin/monitor/job/${taskId}`);
    return unwrapResult(result.data);
}
