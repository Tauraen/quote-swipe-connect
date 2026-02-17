import { API_BASE_URL } from '../constants/config';
import { getToken } from './storage';
import { authenticate } from './auth';

/**
 * Make an authenticated API request. On 401, refresh token and retry once.
 */
async function authorizedFetch(endpoint, options = {}) {
  let token = await getToken();

  const doFetch = (authToken) =>
    fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
        ...(options.headers || {}),
      },
    });

  let response = await doFetch(token);

  // Auto-refresh on 401
  if (response.status === 401) {
    token = await authenticate();
    response = await doFetch(token);
  }

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

/**
 * Fetch all reports from the API.
 */
export async function getAllReports() {
  return authorizedFetch('/api/Report/GetAllReports');
}

/**
 * Group reports by workspace.
 */
export function groupByWorkspace(reports) {
  const workspaces = {};

  reports.forEach((report) => {
    const wsName = report.workspaceName || report.WorkspaceName || 'Overig';
    const wsId = report.workspaceId || report.WorkspaceId || wsName;

    if (!workspaces[wsId]) {
      workspaces[wsId] = {
        id: wsId,
        name: wsName,
        reports: [],
      };
    }
    workspaces[wsId].reports.push(normalizeReport(report));
  });

  return Object.values(workspaces);
}

/**
 * Normalize report fields to a consistent shape.
 */
export function normalizeReport(report) {
  return {
    id: report.id || report.Id || report.reportId || report.ReportId,
    name: report.name || report.Name || report.reportName || report.ReportName || 'Naamloos rapport',
    workspaceName: report.workspaceName || report.WorkspaceName || 'Overig',
    workspaceId: report.workspaceId || report.WorkspaceId || null,
    embedUrl: report.embedUrl || report.EmbedUrl || report.url || report.Url || null,
    datasetId: report.datasetId || report.DatasetId || null,
  };
}
