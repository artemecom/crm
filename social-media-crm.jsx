import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, Eye, Heart, Share2, Plus, Calendar, Instagram, Youtube, Music2, Download, Upload, X, Edit2, Trash2 } from 'lucide-react';

const SocialMediaCRM = () => {
  const [accounts, setAccounts] = useState([]);
  const [metrics, setMetrics] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [showAddMetric, setShowAddMetric] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingAccount, setEditingAccount] = useState(null);

  // Загрузка данных при старте
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const accountsData = await window.storage.get('sm-accounts');
      const metricsData = await window.storage.get('sm-metrics');
      
      if (accountsData) {
        setAccounts(JSON.parse(accountsData.value));
      }
      if (metricsData) {
        setMetrics(JSON.parse(metricsData.value));
      }
    } catch (error) {
      console.log('Первый запуск - данные будут созданы');
    } finally {
      setLoading(false);
    }
  };

  const saveAccounts = async (newAccounts) => {
    await window.storage.set('sm-accounts', JSON.stringify(newAccounts));
    setAccounts(newAccounts);
  };

  const saveMetrics = async (newMetrics) => {
    await window.storage.set('sm-metrics', JSON.stringify(newMetrics));
    setMetrics(newMetrics);
  };

  const addAccount = async (account) => {
    const newAccount = {
      id: Date.now().toString(),
      ...account,
      createdAt: new Date().toISOString()
    };
    await saveAccounts([...accounts, newAccount]);
    setShowAddAccount(false);
  };

  const updateAccount = async (updatedAccount) => {
    const newAccounts = accounts.map(acc => 
      acc.id === updatedAccount.id ? updatedAccount : acc
    );
    await saveAccounts(newAccounts);
    setEditingAccount(null);
  };

  const deleteAccount = async (accountId) => {
    if (confirm('Удалить аккаунт? Все связанные метрики также будут удалены.')) {
      const newAccounts = accounts.filter(acc => acc.id !== accountId);
      const newMetrics = metrics.filter(m => m.accountId !== accountId);
      await saveAccounts(newAccounts);
      await saveMetrics(newMetrics);
    }
  };

  const addMetric = async (metric) => {
    const newMetric = {
      id: Date.now().toString(),
      ...metric,
      createdAt: new Date().toISOString()
    };
    await saveMetrics([...metrics, newMetric]);
    setShowAddMetric(false);
  };

  // Функции для расчета метрик
  const getDateRange = (period) => {
    const now = new Date();
    const ranges = {
      day: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      week: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
      month: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
      year: new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
    };
    return ranges[period];
  };

  const getMetricsForPeriod = (period) => {
    const startDate = getDateRange(period);
    return metrics.filter(m => new Date(m.date) >= startDate);
  };

  const calculateTotals = (period) => {
    const periodMetrics = getMetricsForPeriod(period);
    return periodMetrics.reduce((acc, m) => ({
      views: acc.views + (m.views || 0),
      likes: acc.likes + (m.likes || 0),
      shares: acc.shares + (m.shares || 0),
      followers: acc.followers + (m.followerGrowth || 0)
    }), { views: 0, likes: 0, shares: 0, followers: 0 });
  };

  const getAccountMetrics = (accountId, period) => {
    const startDate = getDateRange(period);
    return metrics.filter(m => 
      m.accountId === accountId && new Date(m.date) >= startDate
    );
  };

  const exportData = () => {
    const data = { accounts, metrics };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `social-media-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const importData = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const text = await file.text();
      const data = JSON.parse(text);
      await saveAccounts(data.accounts || []);
      await saveMetrics(data.metrics || []);
    }
  };

  const getPlatformIcon = (platform) => {
    switch(platform) {
      case 'instagram': return <Instagram className="w-5 h-5" />;
      case 'youtube': return <Youtube className="w-5 h-5" />;
      case 'tiktok': return <Music2 className="w-5 h-5" />;
      default: return null;
    }
  };

  const getPlatformColor = (platform) => {
    switch(platform) {
      case 'instagram': return 'from-purple-500 to-pink-500';
      case 'youtube': return 'from-red-500 to-red-600';
      case 'tiktok': return 'from-cyan-400 to-pink-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-white text-xl">Загрузка...</div>
      </div>
    );
  }

  const totals = calculateTotals(selectedPeriod);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&display=swap');
        
        * {
          font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }

        .animate-slide-in {
          animation: slideIn 0.5s ease-out;
        }

        .animate-pulse-slow {
          animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .metric-card {
          background: linear-gradient(135deg, rgba(30, 41, 59, 0.4) 0%, rgba(15, 23, 42, 0.4) 100%);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.3s ease;
        }

        .metric-card:hover {
          transform: translateY(-5px);
          border-color: rgba(255, 255, 255, 0.2);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
        }

        .gradient-text {
          background: linear-gradient(135deg, #f59e0b 0%, #ec4899 50%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .glass-panel {
          background: rgba(30, 41, 59, 0.3);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .btn-primary {
          background: linear-gradient(135deg, #f59e0b 0%, #ec4899 100%);
          transition: all 0.3s ease;
        }

        .btn-primary:hover {
          transform: scale(1.05);
          box-shadow: 0 10px 30px rgba(236, 72, 153, 0.4);
        }

        .platform-badge {
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        input, select, textarea {
          background: rgba(30, 41, 59, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.1);
          transition: all 0.3s ease;
        }

        input:focus, select:focus, textarea:focus {
          outline: none;
          border-color: #ec4899;
          box-shadow: 0 0 0 3px rgba(236, 72, 153, 0.1);
        }

        .tab-button {
          position: relative;
          transition: all 0.3s ease;
        }

        .tab-button.active::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #f59e0b, #ec4899);
          border-radius: 3px 3px 0 0;
        }

        .shimmer {
          background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.1) 50%, transparent 100%);
          background-size: 1000px 100%;
          animation: shimmer 3s infinite;
        }
      `}</style>

      {/* Header */}
      <div className="glass-panel border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-pink-500 rounded-2xl flex items-center justify-center rotate-3 hover:rotate-6 transition-transform">
                <BarChart3 className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold gradient-text">Social Media CRM</h1>
                <p className="text-slate-400 text-sm mt-1">E-commerce & Shopify Analytics</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={exportData}
                className="px-4 py-2 glass-panel rounded-xl hover:bg-white/10 transition-all flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Экспорт
              </button>
              <label className="px-4 py-2 glass-panel rounded-xl hover:bg-white/10 transition-all flex items-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4" />
                Импорт
                <input type="file" accept=".json" onChange={importData} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex gap-2 mb-6">
          {[
            { id: 'dashboard', label: 'Дашборд', icon: BarChart3 },
            { id: 'accounts', label: 'Аккаунты', icon: Users },
            { id: 'metrics', label: 'Метрики', icon: TrendingUp }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`tab-button px-6 py-3 rounded-xl flex items-center gap-2 ${
                activeTab === tab.id 
                  ? 'active glass-panel text-white' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Period Selector */}
        {activeTab === 'dashboard' && (
          <div className="flex gap-2 mb-6 animate-slide-in">
            {[
              { id: 'day', label: 'День' },
              { id: 'week', label: 'Неделя' },
              { id: 'month', label: 'Месяц' },
              { id: 'year', label: 'Год' }
            ].map(period => (
              <button
                key={period.id}
                onClick={() => setSelectedPeriod(period.id)}
                className={`px-5 py-2 rounded-xl transition-all ${
                  selectedPeriod === period.id
                    ? 'btn-primary text-white font-medium'
                    : 'glass-panel hover:bg-white/10 text-slate-300'
                }`}
              >
                {period.label}
              </button>
            ))}
          </div>
        )}

        {/* Dashboard View */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-slide-in">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="metric-card p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                    <Eye className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-2xl animate-pulse-slow">👁️</span>
                </div>
                <h3 className="text-slate-400 text-sm font-medium mb-2">Просмотры</h3>
                <p className="text-4xl font-bold mb-1">{totals.views.toLocaleString()}</p>
                <p className="text-green-400 text-sm">За {selectedPeriod === 'day' ? 'день' : selectedPeriod === 'week' ? 'неделю' : selectedPeriod === 'month' ? 'месяц' : 'год'}</p>
              </div>

              <div className="metric-card p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-xl flex items-center justify-center">
                    <Heart className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-2xl animate-pulse-slow">❤️</span>
                </div>
                <h3 className="text-slate-400 text-sm font-medium mb-2">Лайки</h3>
                <p className="text-4xl font-bold mb-1">{totals.likes.toLocaleString()}</p>
                <p className="text-green-400 text-sm">Всего реакций</p>
              </div>

              <div className="metric-card p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-500 rounded-xl flex items-center justify-center">
                    <Share2 className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-2xl animate-pulse-slow">🔄</span>
                </div>
                <h3 className="text-slate-400 text-sm font-medium mb-2">Репосты</h3>
                <p className="text-4xl font-bold mb-1">{totals.shares.toLocaleString()}</p>
                <p className="text-green-400 text-sm">Охват расширен</p>
              </div>

              <div className="metric-card p-6 rounded-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-2xl animate-pulse-slow">📈</span>
                </div>
                <h3 className="text-slate-400 text-sm font-medium mb-2">Рост подписчиков</h3>
                <p className="text-4xl font-bold mb-1">+{totals.followers.toLocaleString()}</p>
                <p className="text-green-400 text-sm">Новых подписчиков</p>
              </div>
            </div>

            {/* Accounts Performance */}
            <div className="glass-panel rounded-2xl p-6">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <Calendar className="w-6 h-6 text-amber-500" />
                Производительность аккаунтов
              </h2>
              
              {accounts.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-slate-400 mb-4">Аккаунты не добавлены</p>
                  <button
                    onClick={() => setActiveTab('accounts')}
                    className="btn-primary px-6 py-3 rounded-xl font-medium"
                  >
                    Добавить первый аккаунт
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {accounts.map(account => {
                    const accountMetrics = getAccountMetrics(account.id, selectedPeriod);
                    const accountTotals = accountMetrics.reduce((acc, m) => ({
                      views: acc.views + (m.views || 0),
                      likes: acc.likes + (m.likes || 0),
                      shares: acc.shares + (m.shares || 0),
                      followers: acc.followers + (m.followerGrowth || 0)
                    }), { views: 0, likes: 0, shares: 0, followers: 0 });

                    return (
                      <div key={account.id} className="metric-card p-5 rounded-xl">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 bg-gradient-to-br ${getPlatformColor(account.platform)} rounded-lg flex items-center justify-center`}>
                              {getPlatformIcon(account.platform)}
                            </div>
                            <div>
                              <h3 className="font-semibold">{account.name}</h3>
                              <p className="text-slate-400 text-sm">@{account.username}</p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-slate-400 text-sm">Просмотры</span>
                            <span className="font-semibold">{accountTotals.views.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-400 text-sm">Лайки</span>
                            <span className="font-semibold">{accountTotals.likes.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-400 text-sm">Репосты</span>
                            <span className="font-semibold">{accountTotals.shares.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-400 text-sm">Рост</span>
                            <span className="font-semibold text-green-400">+{accountTotals.followers.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Accounts View */}
        {activeTab === 'accounts' && (
          <div className="animate-slide-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Управление аккаунтами</h2>
              <button
                onClick={() => setShowAddAccount(true)}
                className="btn-primary px-6 py-3 rounded-xl font-medium flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Добавить аккаунт
              </button>
            </div>

            {accounts.length === 0 ? (
              <div className="glass-panel rounded-2xl p-12 text-center">
                <Users className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Нет аккаунтов</h3>
                <p className="text-slate-400 mb-6">Добавьте свой первый аккаунт для начала отслеживания</p>
                <button
                  onClick={() => setShowAddAccount(true)}
                  className="btn-primary px-8 py-3 rounded-xl font-medium"
                >
                  Добавить аккаунт
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {accounts.map(account => (
                  <div key={account.id} className="metric-card p-6 rounded-2xl">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 bg-gradient-to-br ${getPlatformColor(account.platform)} rounded-xl flex items-center justify-center`}>
                          {getPlatformIcon(account.platform)}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{account.name}</h3>
                          <p className="text-slate-400 text-sm">@{account.username}</p>
                        </div>
                      </div>
                    </div>

                    <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium platform-badge bg-gradient-to-r ${getPlatformColor(account.platform)} mb-4`}>
                      {account.platform.toUpperCase()}
                    </div>

                    {account.description && (
                      <p className="text-slate-300 text-sm mb-4">{account.description}</p>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingAccount(account)}
                        className="flex-1 py-2 glass-panel rounded-lg hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                      >
                        <Edit2 className="w-4 h-4" />
                        Изменить
                      </button>
                      <button
                        onClick={() => deleteAccount(account.id)}
                        className="flex-1 py-2 glass-panel rounded-lg hover:bg-red-500/20 text-red-400 transition-all flex items-center justify-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Удалить
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Metrics View */}
        {activeTab === 'metrics' && (
          <div className="animate-slide-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Добавление метрик</h2>
              <button
                onClick={() => setShowAddMetric(true)}
                className="btn-primary px-6 py-3 rounded-xl font-medium flex items-center gap-2"
                disabled={accounts.length === 0}
              >
                <Plus className="w-5 h-5" />
                Добавить метрику
              </button>
            </div>

            {accounts.length === 0 ? (
              <div className="glass-panel rounded-2xl p-12 text-center">
                <TrendingUp className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Сначала добавьте аккаунты</h3>
                <p className="text-slate-400 mb-6">Для добавления метрик нужен хотя бы один аккаунт</p>
                <button
                  onClick={() => setActiveTab('accounts')}
                  className="btn-primary px-8 py-3 rounded-xl font-medium"
                >
                  Перейти к аккаунтам
                </button>
              </div>
            ) : metrics.length === 0 ? (
              <div className="glass-panel rounded-2xl p-12 text-center">
                <BarChart3 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Нет метрик</h3>
                <p className="text-slate-400 mb-6">Начните отслеживать производительность ваших аккаунтов</p>
                <button
                  onClick={() => setShowAddMetric(true)}
                  className="btn-primary px-8 py-3 rounded-xl font-medium"
                >
                  Добавить первую метрику
                </button>
              </div>
            ) : (
              <div className="glass-panel rounded-2xl p-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-4 px-4 text-slate-400 font-medium">Дата</th>
                        <th className="text-left py-4 px-4 text-slate-400 font-medium">Аккаунт</th>
                        <th className="text-right py-4 px-4 text-slate-400 font-medium">Просмотры</th>
                        <th className="text-right py-4 px-4 text-slate-400 font-medium">Лайки</th>
                        <th className="text-right py-4 px-4 text-slate-400 font-medium">Репосты</th>
                        <th className="text-right py-4 px-4 text-slate-400 font-medium">Рост</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.sort((a, b) => new Date(b.date) - new Date(a.date)).map(metric => {
                        const account = accounts.find(a => a.id === metric.accountId);
                        return (
                          <tr key={metric.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                            <td className="py-4 px-4">{new Date(metric.date).toLocaleDateString('ru-RU')}</td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2">
                                <div className={`w-8 h-8 bg-gradient-to-br ${getPlatformColor(account?.platform)} rounded-lg flex items-center justify-center`}>
                                  {getPlatformIcon(account?.platform)}
                                </div>
                                <span>{account?.name}</span>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-right font-medium">{metric.views?.toLocaleString() || 0}</td>
                            <td className="py-4 px-4 text-right font-medium">{metric.likes?.toLocaleString() || 0}</td>
                            <td className="py-4 px-4 text-right font-medium">{metric.shares?.toLocaleString() || 0}</td>
                            <td className="py-4 px-4 text-right font-medium text-green-400">+{metric.followerGrowth?.toLocaleString() || 0}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Account Modal */}
      {(showAddAccount || editingAccount) && (
        <AccountModal
          account={editingAccount}
          onSave={editingAccount ? updateAccount : addAccount}
          onClose={() => {
            setShowAddAccount(false);
            setEditingAccount(null);
          }}
        />
      )}

      {/* Add Metric Modal */}
      {showAddMetric && (
        <MetricModal
          accounts={accounts}
          onSave={addMetric}
          onClose={() => setShowAddMetric(false)}
        />
      )}
    </div>
  );
};

const AccountModal = ({ account, onSave, onClose }) => {
  const [formData, setFormData] = useState(account || {
    name: '',
    username: '',
    platform: 'instagram',
    description: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-slide-in">
      <div className="glass-panel rounded-2xl p-8 max-w-md w-full border border-white/20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">{account ? 'Редактировать аккаунт' : 'Новый аккаунт'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Платформа</label>
            <select
              value={formData.platform}
              onChange={(e) => setFormData({...formData, platform: e.target.value})}
              className="w-full px-4 py-3 rounded-xl text-white"
              required
            >
              <option value="instagram">Instagram</option>
              <option value="youtube">YouTube</option>
              <option value="tiktok">TikTok</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Название</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              className="w-full px-4 py-3 rounded-xl text-white"
              placeholder="Мой E-commerce канал"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Username</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              className="w-full px-4 py-3 rounded-xl text-white"
              placeholder="shopify_expert"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Описание (опционально)</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full px-4 py-3 rounded-xl text-white resize-none"
              rows="3"
              placeholder="Основной канал для продвижения Shopify продуктов..."
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 glass-panel rounded-xl hover:bg-white/10 transition-all font-medium"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="flex-1 py-3 btn-primary rounded-xl font-medium"
            >
              {account ? 'Сохранить' : 'Добавить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const MetricModal = ({ accounts, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    accountId: accounts[0]?.id || '',
    date: new Date().toISOString().split('T')[0],
    views: 0,
    likes: 0,
    shares: 0,
    followerGrowth: 0
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      views: parseInt(formData.views) || 0,
      likes: parseInt(formData.likes) || 0,
      shares: parseInt(formData.shares) || 0,
      followerGrowth: parseInt(formData.followerGrowth) || 0
    });
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-slide-in">
      <div className="glass-panel rounded-2xl p-8 max-w-md w-full border border-white/20">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Новая метрика</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Аккаунт</label>
            <select
              value={formData.accountId}
              onChange={(e) => setFormData({...formData, accountId: e.target.value})}
              className="w-full px-4 py-3 rounded-xl text-white"
              required
            >
              {accounts.map(account => (
                <option key={account.id} value={account.id}>
                  {account.name} (@{account.username})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Дата</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              className="w-full px-4 py-3 rounded-xl text-white"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">👁️ Просмотры</label>
              <input
                type="number"
                value={formData.views}
                onChange={(e) => setFormData({...formData, views: e.target.value})}
                className="w-full px-4 py-3 rounded-xl text-white"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">❤️ Лайки</label>
              <input
                type="number"
                value={formData.likes}
                onChange={(e) => setFormData({...formData, likes: e.target.value})}
                className="w-full px-4 py-3 rounded-xl text-white"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">🔄 Репосты</label>
              <input
                type="number"
                value={formData.shares}
                onChange={(e) => setFormData({...formData, shares: e.target.value})}
                className="w-full px-4 py-3 rounded-xl text-white"
                min="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">📈 Рост</label>
              <input
                type="number"
                value={formData.followerGrowth}
                onChange={(e) => setFormData({...formData, followerGrowth: e.target.value})}
                className="w-full px-4 py-3 rounded-xl text-white"
                min="0"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 glass-panel rounded-xl hover:bg-white/10 transition-all font-medium"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="flex-1 py-3 btn-primary rounded-xl font-medium"
            >
              Добавить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SocialMediaCRM;