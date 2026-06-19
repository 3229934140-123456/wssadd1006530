export default defineAppConfig({
  pages: [
    'pages/daily/index',
    'pages/anomaly/index',
    'pages/handover/index',
    'pages/review/index',
    'pages/summary/index',
    'pages/history/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#0D7C66',
    navigationBarTitleText: '日清看板',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#86909c',
    selectedColor: '#0D7C66',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      { pagePath: 'pages/daily/index', text: '日结' },
      { pagePath: 'pages/anomaly/index', text: '异常' },
      { pagePath: 'pages/handover/index', text: '交班' },
      { pagePath: 'pages/review/index', text: '复核' },
      { pagePath: 'pages/summary/index', text: '汇总' }
    ]
  }
})
