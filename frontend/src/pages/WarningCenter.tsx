import { Card, Col, List, Row, Segmented, Tag, Typography } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { StatCard } from '../components/common/StatCard';
import { useWarningStore } from '../stores/warningStore';
import { WarningCategory, WarningItem, RiskLevel } from '../types/warning';

const categoryLabel: Record<WarningCategory, string> = {
  DelayedConstruction: '延期施工',
  BudgetOverrun: '预算超支',
  MaterialNotReceived: '材料未签收'
};

const riskColor: Record<RiskLevel, string> = {
  High: 'error',
  Medium: 'warning',
  Low: 'success'
};

const riskLabel: Record<RiskLevel, string> = {
  High: '高风险',
  Medium: '中风险',
  Low: '低风险'
};

const filterOptions = [
  { label: '全部', value: 'All' },
  { label: '延期施工', value: 'DelayedConstruction' },
  { label: '预算超支', value: 'BudgetOverrun' },
  { label: '材料未签收', value: 'MaterialNotReceived' }
] as const;

type FilterValue = (typeof filterOptions)[number]['value'];

export function WarningCenter() {
  const { warnings, summary, fetchWarnings, fetchSummary } = useWarningStore();
  const [filter, setFilter] = useState<FilterValue>('All');

  useEffect(() => {
    void fetchWarnings();
    void fetchSummary();
  }, [fetchWarnings, fetchSummary]);

  const filtered = useMemo(() => {
    if (filter === 'All') return warnings;
    return warnings.filter((w) => w.category === filter);
  }, [warnings, filter]);

  return (
    <div>
      <div className="page-header">
        <Typography.Title level={2}>预警中心</Typography.Title>
      </div>

      {summary && (
        <Row gutter={16} className="section">
          <Col span={6}><StatCard title="预警总数" value={summary.total} /></Col>
          <Col span={6}><StatCard title="高风险" value={summary.high} /></Col>
          <Col span={6}><StatCard title="中风险" value={summary.medium} /></Col>
          <Col span={6}><StatCard title="低风险" value={summary.low} /></Col>
        </Row>
      )}

      <Card
        className="section"
        title="预警列表"
        extra={
          <Segmented
            options={filterOptions.map((o) => ({ label: o.label, value: o.value }))}
            value={filter}
            onChange={(v) => setFilter(v as FilterValue)}
          />
        }
      >
        <List
          dataSource={filtered}
          renderItem={(item: WarningItem) => (
            <List.Item
              actions={[<Tag key="risk" color={riskColor[item.riskLevel]}>{riskLabel[item.riskLevel]}</Tag>]}
            >
              <List.Item.Meta
                title={<>{item.title} <Tag>{categoryLabel[item.category]}</Tag></>}
                description={item.detail}
              />
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
}
