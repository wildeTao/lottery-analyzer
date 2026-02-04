/**
 * 超真实摇奖机组件 - 完整物理引擎版本
 * 完全模拟体彩开奖现场的真实摇奖机效果
 * 包含物理引擎、球体碰撞、3D效果等
 */

import React, { useState, useEffect, useRef } from 'react';

interface Ball {
  id: number;
  number: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
}

interface LotteryMachineProps {
  finalNumbers: { front: number[], back: number[] };
  onComplete: () => void;
  generationType: 'smart' | 'random';
}

export const LotteryMachine: React.FC<LotteryMachineProps> = ({ 
  finalNumbers, 
  onComplete,
  generationType 
}) => {
  const [phase, setPhase] = useState<'mixing' | 'drawing' | 'complete'>('mixing');
  const [drawnBalls, setDrawnBalls] = useState<Array<{number: number, zone: 'front' | 'back'}>>([]);
  const [currentDrawIndex, setCurrentDrawIndex] = useState(0);
  const [mixingBalls, setMixingBalls] = useState<Ball[]>([]);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const audioContextRef = useRef<AudioContext | null>(null);

  // 初始化音频上下文
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  // 播放混合音效（持续的滚动声）
  const playMixingSound = () => {
    if (!audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(100 + Math.random() * 50, ctx.currentTime);
    gainNode.gain.setValueAtTime(0.05, ctx.currentTime);
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.1);
  };

  // 播放出球音效
  const playDrawSound = () => {
    if (!audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.3);
    
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.3);
  };

  // 播放完成音效（庆祝声）
  const playCompleteSound = () => {
    if (!audioContextRef.current) return;
    
    const ctx = audioContextRef.current;
    
    // 播放一系列上升的音符
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, index) => {
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.15);
      
      gainNode.gain.setValueAtTime(0.2, ctx.currentTime + index * 0.15);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + index * 0.15 + 0.3);
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.start(ctx.currentTime + index * 0.15);
      oscillator.stop(ctx.currentTime + index * 0.15 + 0.3);
    });
  };

  // 物理引擎常量 - 调整为更动态的参数
  const GRAVITY = 0.15;          // 降低重力，让球体更轻盈
  const FRICTION = 0.995;        // 减少阻力，保持运动
  const BOUNCE = 0.85;           // 提高反弹，更有弹性
  const BALL_RADIUS = 4.5;       // 稍微减小球体
  const CONTAINER_RADIUS = 40;   // 容器半径
  const CENTER_X = 50;
  const CENTER_Y = 50;
  const UPWARD_FORCE = 0.8;      // 向上的气流力量

  // 初始化35个号码球 - 更分散的初始位置
  useEffect(() => {
    const balls: Ball[] = [];
    for (let i = 1; i <= 35; i++) {
      // 在圆形区域内更均匀分布
      const angle = (i / 35) * Math.PI * 2 + Math.random() * 0.5;
      const distance = (Math.random() * 0.6 + 0.2) * (CONTAINER_RADIUS - BALL_RADIUS);
      balls.push({
        id: i,
        number: i,
        x: CENTER_X + Math.cos(angle) * distance,
        y: CENTER_Y + Math.sin(angle) * distance,
        vx: (Math.random() - 0.5) * 8,  // 增加初始速度
        vy: (Math.random() - 0.5) * 8,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 15  // 增加旋转速度
      });
    }
    setMixingBalls(balls);
  }, []);

  // 检测两个球是否碰撞
  const checkBallCollision = (ball1: Ball, ball2: Ball): boolean => {
    const dx = ball2.x - ball1.x;
    const dy = ball2.y - ball1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < BALL_RADIUS * 2;
  };

  // 处理两个球的碰撞
  const handleBallCollision = (ball1: Ball, ball2: Ball) => {
    const dx = ball2.x - ball1.x;
    const dy = ball2.y - ball1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance === 0) return;
    
    // 碰撞法向量
    const nx = dx / distance;
    const ny = dy / distance;
    
    // 相对速度
    const dvx = ball2.vx - ball1.vx;
    const dvy = ball2.vy - ball1.vy;
    
    // 相对速度在法向量上的投影
    const dvn = dvx * nx + dvy * ny;
    
    // 如果球正在分离，不处理
    if (dvn > 0) return;
    
    // 碰撞冲量
    const impulse = (2 * dvn) / 2; // 假设质量相等
    
    // 更新速度
    ball1.vx += impulse * nx;
    ball1.vy += impulse * ny;
    ball2.vx -= impulse * nx;
    ball2.vy -= impulse * ny;
    
    // 分离重叠的球
    const overlap = BALL_RADIUS * 2 - distance;
    const separationX = (overlap / 2) * nx;
    const separationY = (overlap / 2) * ny;
    ball1.x -= separationX;
    ball1.y -= separationY;
    ball2.x += separationX;
    ball2.y += separationY;
  };

  // 物理引擎更新 - 增强动态效果
  const updatePhysics = (balls: Ball[]): Ball[] => {
    const newBalls = balls.map(ball => {
      let { x, y, vx, vy, rotation, rotationSpeed } = ball;
      
      // 计算到中心的距离和角度
      const dx = x - CENTER_X;
      const dy = y - CENTER_Y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      // 应用重力（向下）
      vy += GRAVITY;
      
      // 应用向上的气流力（模拟真实摇奖机的气流）
      // 气流在底部更强，顶部较弱
      const heightFactor = (y - CENTER_Y + CONTAINER_RADIUS) / (CONTAINER_RADIUS * 2);
      if (heightFactor > 0.5) { // 在下半部分
        vy -= UPWARD_FORCE * (heightFactor - 0.5) * 2;
      }
      
      // 添加旋转气流（让球体绕圈运动）
      const angle = Math.atan2(dy, dx);
      const tangentX = -Math.sin(angle);
      const tangentY = Math.cos(angle);
      const rotationForce = 0.15;
      vx += tangentX * rotationForce;
      vy += tangentY * rotationForce;
      
      // 应用空气阻力
      vx *= FRICTION;
      vy *= FRICTION;
      
      // 更新位置
      x += vx;
      y += vy;
      
      // 更新旋转
      rotation += rotationSpeed;
      rotationSpeed *= 0.99;
      
      // 边界碰撞检测（圆形容器）
      if (distance + BALL_RADIUS > CONTAINER_RADIUS) {
        // 碰到边界，反弹
        const angle = Math.atan2(dy, dx);
        x = CENTER_X + Math.cos(angle) * (CONTAINER_RADIUS - BALL_RADIUS);
        y = CENTER_Y + Math.sin(angle) * (CONTAINER_RADIUS - BALL_RADIUS);
        
        // 反弹速度
        const normalX = dx / distance;
        const normalY = dy / distance;
        const dotProduct = vx * normalX + vy * normalY;
        vx = (vx - 2 * dotProduct * normalX) * BOUNCE;
        vy = (vy - 2 * dotProduct * normalY) * BOUNCE;
        
        // 增加旋转
        rotationSpeed += (Math.random() - 0.5) * 8;
      }
      
      // 增强随机气流扰动（更频繁，更强）
      if (Math.random() < 0.15) { // 提高到15%概率
        vx += (Math.random() - 0.5) * 4;
        vy += (Math.random() - 0.5) * 4;
      }
      
      return { ...ball, x, y, vx, vy, rotation, rotationSpeed };
    });
    
    // 球体间碰撞检测
    for (let i = 0; i < newBalls.length; i++) {
      for (let j = i + 1; j < newBalls.length; j++) {
        if (checkBallCollision(newBalls[i], newBalls[j])) {
          handleBallCollision(newBalls[i], newBalls[j]);
        }
      }
    }
    
    return newBalls;
  };

  // 物理引擎动画循环
  useEffect(() => {
    if (phase === 'mixing' && mixingBalls.length > 0) {
      let lastTime = Date.now();
      let soundInterval: number;
      
      // 播放混合音效
      soundInterval = window.setInterval(() => {
        playMixingSound();
      }, 200); // 每200ms播放一次滚动声
      
      const animate = () => {
        const currentTime = Date.now();
        const deltaTime = currentTime - lastTime;
        
        // 限制帧率，避免性能问题
        if (deltaTime >= 16) { // 约60 FPS
          setMixingBalls(prevBalls => updatePhysics(prevBalls));
          lastTime = currentTime;
        }
        
        animationFrameRef.current = requestAnimationFrame(animate);
      };
      
      animationFrameRef.current = requestAnimationFrame(animate);
      
      // 5秒后开始抽球
      const timer = setTimeout(() => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        clearInterval(soundInterval);
        setPhase('drawing');
      }, 5000);
      
      return () => {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
        }
        clearInterval(soundInterval);
        clearTimeout(timer);
      };
    }
  }, [phase, mixingBalls.length]);

  // 抽球阶段
  useEffect(() => {
    if (phase === 'drawing') {
      const totalBalls = 7;
      
      if (currentDrawIndex < totalBalls) {
        const timer = setTimeout(() => {
          const isBackZone = currentDrawIndex >= 5;
          const index = isBackZone ? currentDrawIndex - 5 : currentDrawIndex;
          const number = isBackZone ? finalNumbers.back[index] : finalNumbers.front[index];
          
          // 播放出球音效
          playDrawSound();
          
          setDrawnBalls(prev => [...prev, { number, zone: isBackZone ? 'back' : 'front' }]);
          setCurrentDrawIndex(prev => prev + 1);
        }, 800);
        return () => clearTimeout(timer);
      } else {
        setTimeout(() => {
          setPhase('complete');
          // 播放完成音效
          playCompleteSound();
          setTimeout(onComplete, 1500);
        }, 500);
      }
    }
  }, [phase, currentDrawIndex, finalNumbers, onComplete]);

  const renderNumberBall = (number: number, zone: 'front' | 'back', isDrawing: boolean = false) => {
    const bgColor = zone === 'front' 
      ? 'bg-gradient-to-br from-red-400 via-red-500 to-red-600' 
      : 'bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600';
    
    const sizeClass = isDrawing 
      ? 'w-20 h-20 md:w-24 md:h-24 text-3xl md:text-4xl' 
      : 'w-16 h-16 md:w-20 md:h-20 text-2xl md:text-3xl';
    
    return (
      <div className={`${bgColor} text-white rounded-full ${sizeClass} flex items-center justify-center font-bold shadow-2xl animate-scale-in border-4 border-white/30 relative`}>
        {/* 高光效果 - 左上角 */}
        <div className="absolute top-2 left-2 w-6 h-6 bg-white/50 rounded-full blur-sm"></div>
        {/* 次高光 - 右下角 */}
        <div className="absolute bottom-3 right-3 w-4 h-4 bg-white/20 rounded-full blur-sm"></div>
        {/* 阴影效果 */}
        <div className="absolute inset-0 rounded-full shadow-inner"></div>
        {/* 号码 */}
        <span className="relative z-10">{number.toString().padStart(2, '0')}</span>
      </div>
    );
  };

  return (
    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-6 md:p-10 shadow-2xl border-4 border-gray-700">
      {/* 标题 */}
      <div className="text-center mb-8">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-3 tracking-wider flex items-center justify-center gap-3">
          <svg className="w-10 h-10 text-yellow-400 animate-spin-slow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          大乐透开奖现场
        </h2>
        <p className="text-xl text-blue-300">
          {phase === 'mixing' && '正在混合号码球...'}
          {phase === 'drawing' && `正在抽取第 ${currentDrawIndex + 1} 个号码`}
          {phase === 'complete' && '🎉 开奖完成！'}
        </p>
        <p className="text-sm text-gray-400 mt-2">
          {generationType === 'smart' ? '基于统计分析的智能生成' : '完全随机生成'}
        </p>
      </div>

      {/* 摇奖机容器 */}
      <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/30 rounded-2xl p-8 mb-6 border-2 border-blue-500/30 backdrop-blur-sm">
        {phase === 'mixing' && (
          <div className="text-center py-8">
            {/* 透明球体摇奖机 */}
            <div className="relative w-80 h-80 md:w-96 md:h-96 mx-auto mb-6">
              {/* 球体容器 - 超真实3D效果 */}
              <div className="absolute inset-0 rounded-full shadow-2xl overflow-hidden" style={{
                background: 'radial-gradient(circle at 30% 30%, rgba(96, 165, 250, 0.25), rgba(59, 130, 246, 0.35))',
                border: '8px solid rgba(147, 197, 253, 0.6)',
                boxShadow: '0 0 60px rgba(59, 130, 246, 0.4), inset 0 0 60px rgba(255, 255, 255, 0.1)',
              }}>
                {/* 玻璃反光效果 - 左上角大反光 */}
                <div 
                  className="absolute rounded-full"
                  style={{
                    top: '5%',
                    left: '10%',
                    width: '45%',
                    height: '45%',
                    background: 'radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.4), transparent 70%)',
                    filter: 'blur(20px)',
                  }}
                ></div>
                
                {/* 玻璃反光效果 - 右下角小反光 */}
                <div 
                  className="absolute rounded-full"
                  style={{
                    bottom: '10%',
                    right: '15%',
                    width: '30%',
                    height: '30%',
                    background: 'radial-gradient(circle, rgba(147, 197, 253, 0.3), transparent 60%)',
                    filter: 'blur(15px)',
                  }}
                ></div>
                
                {/* 环境光反射 */}
                <div 
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.15) 0%, transparent 50%, rgba(59, 130, 246, 0.1) 100%)',
                  }}
                ></div>
                
                {/* 多层3D边框效果 */}
                <div className="absolute inset-0 rounded-full" style={{
                  border: '3px solid rgba(255, 255, 255, 0.3)',
                }}></div>
                <div className="absolute rounded-full" style={{
                  inset: '8px',
                  border: '2px solid rgba(255, 255, 255, 0.15)',
                }}></div>
                <div className="absolute rounded-full" style={{
                  inset: '16px',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                }}></div>
                
                {/* 35个号码球 - 真实物理运动 */}
                {mixingBalls.map(ball => {
                  return (
                    <div
                      key={ball.id}
                      className="absolute w-10 h-10 md:w-11 md:h-11 bg-gradient-to-br from-red-400 via-red-500 to-red-600 rounded-full shadow-2xl flex items-center justify-center text-white font-bold text-xs md:text-sm border-2 border-white/40"
                      style={{
                        left: `${ball.x}%`,
                        top: `${ball.y}%`,
                        transform: `translate(-50%, -50%) rotate(${ball.rotation}deg)`,
                        transition: 'none',
                        zIndex: Math.floor(ball.y), // 根据Y坐标设置层级
                      }}
                    >
                      {/* 球体高光 - 更明显 */}
                      <div 
                        className="absolute bg-white/70 rounded-full blur-sm"
                        style={{
                          top: '15%',
                          left: '20%',
                          width: '35%',
                          height: '35%',
                        }}
                      ></div>
                      {/* 球体次高光 */}
                      <div 
                        className="absolute bg-white/30 rounded-full blur-sm"
                        style={{
                          bottom: '20%',
                          right: '20%',
                          width: '25%',
                          height: '25%',
                        }}
                      ></div>
                      {/* 球体阴影 */}
                      <div className="absolute inset-0 rounded-full shadow-inner"></div>
                      {/* 号码 */}
                      <span className="relative z-10 drop-shadow-md">{ball.number.toString().padStart(2, '0')}</span>
                    </div>
                  );
                })}
                
                {/* 出球口 - 更真实的设计 */}
                <div 
                  className="absolute left-1/2 rounded-t-full"
                  style={{
                    bottom: 0,
                    transform: 'translateX(-50%)',
                    width: '22%',
                    height: '12%',
                    background: 'linear-gradient(to bottom, transparent, rgba(30, 58, 138, 0.6), rgba(30, 58, 138, 0.9))',
                    borderTop: '2px solid rgba(96, 165, 250, 0.4)',
                    boxShadow: 'inset 0 2px 10px rgba(0, 0, 0, 0.5)',
                  }}
                ></div>
                
                {/* 气流效果指示器 - 更动态 */}
                <div className="absolute left-1/2 transform -translate-x-1/2" style={{ bottom: '5%' }}>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="rounded-full"
                        style={{
                          width: '3px',
                          height: `${20 + i * 5}px`,
                          background: 'linear-gradient(to top, rgba(96, 165, 250, 0.6), transparent)',
                          animation: `pulse 1s ease-in-out infinite`,
                          animationDelay: `${i * 0.15}s`,
                        }}
                      ></div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* 摇奖机底座 - 专业设计 */}
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-full max-w-md h-16 bg-gradient-to-b from-gray-700 via-gray-800 to-gray-900 rounded-lg shadow-2xl flex items-center justify-center border-t-2 border-gray-600">
                <div className="text-white font-bold text-xl tracking-wider">中国体育彩票</div>
                {/* 底座装饰 - 金色条纹 */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-yellow-500 to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-yellow-600/50 to-transparent"></div>
                {/* 底座螺丝装饰 */}
                <div className="absolute top-2 left-4 w-2 h-2 bg-gray-600 rounded-full border border-gray-500"></div>
                <div className="absolute top-2 right-4 w-2 h-2 bg-gray-600 rounded-full border border-gray-500"></div>
              </div>
            </div>
            
            <div className="mt-12">
              <p className="text-white text-xl font-bold mb-2 animate-pulse">正在混合号码球...</p>
              <p className="text-blue-300 text-sm">35个号码球正在剧烈翻滚中</p>
              <div className="mt-4 flex justify-center gap-2">
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  ></div>
                ))}
              </div>
            </div>
          </div>
        )}

        {(phase === 'drawing' || phase === 'complete') && (
          <div className="space-y-8">
            {/* 前区号码 */}
            <div className="bg-gradient-to-br from-red-900/40 to-red-800/40 rounded-2xl p-6 border-2 border-red-400/30">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-700 rounded-lg flex items-center justify-center shadow-lg border-2 border-red-300/50">
                  <span className="text-white font-bold text-lg">前</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-white">前区号码</h3>
              </div>
              <div className="flex justify-center gap-4 flex-wrap">
                {Array.from({ length: 5 }).map((_, index) => {
                  const ball = drawnBalls.find((b, i) => b.zone === 'front' && i === index);
                  return (
                    <div key={index} className="relative">
                      {ball ? (
                        <>
                          {renderNumberBall(ball.number, 'front', phase === 'drawing')}
                          {/* 地面阴影 */}
                          <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-16 h-3 bg-black/30 rounded-full blur-md"></div>
                        </>
                      ) : (
                        <div className="w-16 h-16 md:w-20 md:h-20 bg-gray-700/50 rounded-full border-2 border-dashed border-gray-500 flex items-center justify-center relative">
                          <span className="text-gray-500 text-3xl animate-pulse">?</span>
                          {/* 等待动画 */}
                          <div className="absolute inset-0 rounded-full border-2 border-gray-400/30 animate-ping"></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 分隔线 - 更华丽 */}
            <div className="flex items-center justify-center">
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-yellow-500 to-transparent"></div>
              <div className="px-6">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-2xl">+</span>
                </div>
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-transparent via-yellow-500 to-transparent"></div>
            </div>

            {/* 后区号码 */}
            <div className="bg-gradient-to-br from-blue-900/40 to-blue-800/40 rounded-2xl p-6 border-2 border-blue-400/30">
              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center shadow-lg border-2 border-blue-300/50">
                  <span className="text-white font-bold text-lg">后</span>
                </div>
                <h3 className="text-2xl md:text-3xl font-bold text-white">后区号码</h3>
              </div>
              <div className="flex justify-center gap-6">
                {Array.from({ length: 2 }).map((_, index) => {
                  const ball = drawnBalls.find((b, i) => b.zone === 'back' && i - 5 === index);
                  return (
                    <div key={index} className="relative">
                      {ball ? (
                        <>
                          {renderNumberBall(ball.number, 'back', phase === 'drawing')}
                          {/* 地面阴影 */}
                          <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-16 h-3 bg-black/30 rounded-full blur-md"></div>
                        </>
                      ) : (
                        <div className="w-16 h-16 md:w-20 md:h-20 bg-gray-700/50 rounded-full border-2 border-dashed border-gray-500 flex items-center justify-center relative">
                          <span className="text-gray-500 text-3xl animate-pulse">?</span>
                          {/* 等待动画 */}
                          <div className="absolute inset-0 rounded-full border-2 border-gray-400/30 animate-ping"></div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 进度提示 - 更华丽 */}
      {phase === 'drawing' && (
        <div className="text-center">
          <div className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-full backdrop-blur-sm border-2 border-yellow-400/50 shadow-lg">
            <div className="relative">
              <div className="w-4 h-4 bg-yellow-400 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 w-4 h-4 bg-yellow-400 rounded-full animate-ping"></div>
            </div>
            <span className="text-white font-bold text-lg">
              已抽出 {drawnBalls.length} / 7 个号码
            </span>
          </div>
        </div>
      )}

      {phase === 'complete' && (
        <div className="text-center">
          <div className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-green-500/30 to-emerald-500/30 rounded-full border-3 border-green-400 shadow-2xl backdrop-blur-sm">
            <div className="relative">
              <svg className="w-10 h-10 text-green-400 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {/* 光芒效果 */}
              <div className="absolute inset-0 animate-ping">
                <svg className="w-10 h-10 text-green-300 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <span className="text-green-300 font-bold text-2xl">🎉 开奖完成！</span>
          </div>
        </div>
      )}

      {/* 底部提示 */}
      <div className="text-center mt-6">
        <p className="text-gray-400 text-sm">
          * 本摇奖机仅用于演示，基于{generationType === 'smart' ? '统计分析' : '随机算法'}生成号码
        </p>
      </div>
    </div>
  );
};
