import { apiPaths } from '../constants/apiPaths';
import { WarningItem, WarningSummary } from '../types/warning';
import { request } from '../utils/request';

export const warningApi = {
  list: () => request.get<unknown, WarningItem[]>(apiPaths.warnings),
  summary: () => request.get<unknown, WarningSummary>(`${apiPaths.warnings}/summary`)
};
