import { useState } from 'react';

export default function SimpleApp() {
  const [accepted, setAccepted] = useState(false);

  if (!accepted) {
    return (
      <div style={{ 
        position: 'fixed', 
        inset: 0, 
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '40px', 
          borderRadius: '10px',
          maxWidth: '600px'
        }}>
          <h1 style={{ fontSize: '24px', marginBottom: '20px' }}>欢迎使用大乐透数据分析系统</h1>
          <p style={{ marginBottom: '20px' }}>这是一个简化版本的测试</p>
          <button 
            onClick={() => setAccepted(true)}
            style={{
              backgroundColor: '#3b82f6',
              color: 'white',
              padding: '10px 20px',
              borderRadius: '5px',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            我已阅读并理解
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px' }}>
      <h1 style={{ fontSize: '32px', marginBottom: '20px' }}>大乐透数据分析系统</h1>
      <p>主界面内容</p>
    </div>
  );
}
