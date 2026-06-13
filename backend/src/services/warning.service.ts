import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConstructionNode } from '../models/constructionNode.entity';
import { BudgetItem } from '../models/budgetItem.entity';
import { MaterialItem } from '../models/materialItem.entity';
import { PurchaseStatus } from '../types/enums';
import { WarningItem, RiskLevel } from '../types/warning';

const riskOrder: Record<RiskLevel, number> = { High: 0, Medium: 1, Low: 2 };

@Injectable()
export class WarningService {
  constructor(
    @InjectRepository(ConstructionNode) private readonly constructionRepo: Repository<ConstructionNode>,
    @InjectRepository(BudgetItem) private readonly budgetRepo: Repository<BudgetItem>,
    @InjectRepository(MaterialItem) private readonly materialRepo: Repository<MaterialItem>
  ) {}

  async findAll(): Promise<WarningItem[]> {
    const warnings: WarningItem[] = [];

    const delayedNodes = await this.constructionRepo.find({ where: { status: 'Delayed' }, relations: ['project'] });
    for (const node of delayedNodes) {
      const daysDelayed = this.calcDaysDelayed(node);
      const riskLevel = this.constructionRiskLevel(daysDelayed);
      warnings.push({
        id: `delayed-${node.id}`,
        category: 'DelayedConstruction',
        riskLevel,
        title: `施工节点延期：${node.name}`,
        detail: `计划结束 ${node.plannedEndDate}，已延期 ${daysDelayed} 天`,
        relatedId: node.id,
        projectId: node.projectId
      });
    }

    const budgetItems = await this.budgetRepo.find({ relations: ['project'] });
    for (const item of budgetItems) {
      const budgetAmount = Number(item.budgetAmount);
      const actualCost = Number(item.actualCost);
      if (actualCost > budgetAmount && budgetAmount > 0) {
        const overrunRate = (actualCost - budgetAmount) / budgetAmount;
        const riskLevel = this.budgetRiskLevel(overrunRate);
        warnings.push({
          id: `overrun-${item.id}`,
          category: 'BudgetOverrun',
          riskLevel,
          title: `预算超支：${item.category}`,
          detail: `预算 ¥${budgetAmount.toFixed(2)}，实际 ¥${actualCost.toFixed(2)}，超支率 ${(overrunRate * 100).toFixed(1)}%`,
          relatedId: item.id,
          projectId: item.projectId
        });
      }
    }

    const orderedMaterials = await this.materialRepo.find({
      where: { purchaseStatus: PurchaseStatus.Ordered as PurchaseStatus },
      relations: ['project']
    });
    for (const mat of orderedMaterials) {
      warnings.push({
        id: `material-${mat.id}`,
        category: 'MaterialNotReceived',
        riskLevel: 'Medium',
        title: `材料未签收：${mat.name}`,
        detail: `${mat.brand} ${mat.spec}，数量 ${mat.quantity}${mat.unit}，供应商：${mat.supplier}`,
        relatedId: mat.id,
        projectId: mat.projectId
      });
    }

    warnings.sort((a, b) => riskOrder[a.riskLevel] - riskOrder[b.riskLevel]);
    return warnings;
  }

  async getSummary() {
    const warnings = await this.findAll();
    return {
      total: warnings.length,
      high: warnings.filter((w) => w.riskLevel === 'High').length,
      medium: warnings.filter((w) => w.riskLevel === 'Medium').length,
      low: warnings.filter((w) => w.riskLevel === 'Low').length,
      delayedConstruction: warnings.filter((w) => w.category === 'DelayedConstruction').length,
      budgetOverrun: warnings.filter((w) => w.category === 'BudgetOverrun').length,
      materialNotReceived: warnings.filter((w) => w.category === 'MaterialNotReceived').length
    };
  }

  private calcDaysDelayed(node: ConstructionNode): number {
    const planned = new Date(node.plannedEndDate);
    const now = new Date();
    const diff = Math.ceil((now.getTime() - planned.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  }

  private constructionRiskLevel(days: number): RiskLevel {
    if (days >= 14) return 'High';
    if (days >= 7) return 'Medium';
    return 'Low';
  }

  private budgetRiskLevel(rate: number): RiskLevel {
    if (rate >= 0.3) return 'High';
    if (rate >= 0.1) return 'Medium';
    return 'Low';
  }
}
