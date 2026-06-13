import { Card, Col, List, Row, Typography } from 'antd';
import { WarningOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertBanner } from '../components/common/AlertBanner';
import { ProgressBar } from '../components/common/ProgressBar';
import { StatCard } from '../components/common/StatCard';
import { StatusBadge } from '../components/common/StatusBadge';
import { useProjectStore } from '../stores/projectStore';
import { useWarningStore } from '../stores/warningStore';
import { formatBudget, getVarianceRate } from '../utils/formatBudget';

export function Dashboard() {
  const { projects, fetchProjects } = useProjectStore();
  const { summary, fetchSummary } = useWarningStore();
  const navigate = useNavigate();

  useEffect(() => {
    void fetchProjects();
    void fetchSummary();
  }, [fetchProjects, fetchSummary]);

  const project = projects[0];
  const delayed = project?.constructionNodes?.filter((node) => node.status === 'Delayed') ?? [];
  const budgetTotal = project?.budgets?.reduce((sum, item) => sum + Number(item.budgetAmount), 0) ?? 0;
  const actualTotal = project?.budgets?.reduce((sum, item) => sum + Number(item.actualCost), 0) ?? 0;

  return (
    <div>
      <div className="page-header">
        <Typography.Title level={2}>项目总览</Typography.Title>
      </div>

      {summary && (
        <Row gutter={16} className="grid section" onClick={() => navigate('/warnings')} style={{ cursor: 'pointer' }}>
          <Col span={6}>
            <Card hoverable style={{ borderLeft: '4px solid #ff4d4f' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <WarningOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
                <div>
                  <Typography.Text type="secondary">预警总数</Typography.Text>
                  <Typography.Title level={3} style={{ margin: 0 }}>{summary.total}</Typography.Title>
                </div>
              </div>
            </Card>
          </Col>
          <Col span={6}>
            <Card hoverable style={{ borderLeft: '4px solid #ff4d4f' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <WarningOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
                <div>
                  <Typography.Text type="secondary">延期施工</Typography.Text>
                  <Typography.Title level={3} style={{ margin: 0 }}>{summary.delayedConstruction}</Typography.Title>
                </div>
              </div>
            </Card>
          </Col>
          <Col span={6}>
            <Card hoverable style={{ borderLeft: '4px solid #faad14' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <WarningOutlined style={{ fontSize: 24, color: '#faad14' }} />
                <div>
                  <Typography.Text type="secondary">预算超支</Typography.Text>
                  <Typography.Title level={3} style={{ margin: 0 }}>{summary.budgetOverrun}</Typography.Title>
                </div>
              </div>
            </Card>
          </Col>
          <Col span={6}>
            <Card hoverable style={{ borderLeft: '4px solid #1890ff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <WarningOutlined style={{ fontSize: 24, color: '#1890ff' }} />
                <div>
                  <Typography.Text type="secondary">材料未签收</Typography.Text>
                  <Typography.Title level={3} style={{ margin: 0 }}>{summary.materialNotReceived}</Typography.Title>
                </div>
              </div>
            </Card>
          </Col>
        </Row>
      )}

      {delayed.length > 0 && <AlertBanner message={`${delayed.length} 个施工节点延期，请安排验收与排期调整。`} />}
      <div className="grid section">
        {projects.map((item) => (
          <Card key={item.id} title={item.name}>
            <p>{item.address}</p>
            <StatusBadge status={item.status} />
            <p>{item.decorStyle} / {item.area}m² / {formatBudget(Number(item.contractAmount))}</p>
          </Card>
        ))}
      </div>
      {project && (
        <div className="grid section">
          <Card title="预算执行率">
            <ProgressBar value={getVarianceRate(budgetTotal, actualTotal)} />
            <ReactECharts style={{ height: 220 }} option={{ series: [{ type: 'pie', radius: ['55%', '75%'], data: [{ value: actualTotal, name: '已用' }, { value: Math.max(0, budgetTotal - actualTotal), name: '剩余' }] }] }} />
          </Card>
          <Card title="施工甘特概览">
            <List dataSource={project.constructionNodes ?? []} renderItem={(node) => <List.Item><StatusBadge status={node.status} /> {node.name}：{node.plannedStartDate} 至 {node.plannedEndDate}</List.Item>} />
          </Card>
        </div>
      )}
    </div>
  );
}
