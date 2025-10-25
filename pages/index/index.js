// pages/index/index.js
Page({
  data: {
    gameMode: '', // 游戏模式：'single', 'multi', 'room'
    roomId: ''    // 房间ID
  },

  onLoad: function() {
    // 页面加载时的初始化逻辑
    console.log('首页加载完成');
  },

  // 开始单人游戏
  startSinglePlayerGame: function() {
    // 设置游戏模式并导航到游戏页面
    this.setData({
      gameMode: 'single'
    });
    
    wx.navigateTo({
      url: '/pages/game/game?mode=single',
      fail: function() {
        wx.showToast({
          title: '无法进入游戏页面',
          icon: 'none'
        });
      }
    });
  },

  // 开始多人游戏
  startMultiPlayerGame: function() {
    wx.showModal({
      title: '多人游戏',
      content: '请选择游戏模式',
      showCancel: true,
      cancelText: '加入房间',
      confirmText: '创建房间',
      success: (res) => {
        if (res.confirm) {
          // 用户选择创建房间
          this.createRoom();
        } else if (res.cancel) {
          // 用户选择加入房间
          this.showJoinRoomDialog();
        }
      }
    });
  },

  // 创建房间
  createRoom: function() {
    wx.showLoading({
      title: '创建房间中...',
    });
    
    // 模拟创建房间的过程
    setTimeout(() => {
      const roomId = this.generateRoomId();
      this.setData({ roomId: roomId });
      
      wx.hideLoading();
      
      wx.showModal({
        title: '房间创建成功',
        content: `房间ID：${roomId}\n请等待其他玩家加入`,
        showCancel: false,
        success: () => {
          wx.navigateTo({
            url: `/pages/game/game?mode=room&roomId=${roomId}&isCreator=true`
          });
        }
      });
    }, 1000);
  },

  // 显示加入房间对话框
  showJoinRoomDialog: function() {
    wx.showModal({
      title: '加入房间',
      content: '请输入房间ID',
      editable: true,
      placeholderText: '房间ID',
      success: (res) => {
        if (res.confirm && res.content) {
          const roomId = res.content.trim();
          if (roomId) {
            // 验证房间ID并加入
            this.joinRoom(roomId);
          } else {
            wx.showToast({
              title: '房间ID不能为空',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 加入房间
  joinRoom: function(roomId) {
    wx.showLoading({
      title: '加入房间中...',
    });
    
    // 模拟加入房间的过程
    setTimeout(() => {
      wx.hideLoading();
      
      // 模拟房间存在的情况
      wx.navigateTo({
        url: `/pages/game/game?mode=room&roomId=${roomId}&isCreator=false`
      });
    }, 1000);
  },

  // 生成随机房间ID
  generateRoomId: function() {
    const chars = '0123456789';
    let roomId = '';
    for (let i = 0; i < 6; i++) {
      roomId += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return roomId;
  }
});