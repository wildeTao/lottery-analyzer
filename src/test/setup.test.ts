import { describe, it, expect } from 'vitest';

describe('测试环境配置', () => {
  it('应该正确运行基础测试', () => {
    expect(1 + 1).toBe(2);
  });

  it('应该支持 TypeScript', () => {
    const message: string = '测试通过';
    expect(message).toBe('测试通过');
  });
});
