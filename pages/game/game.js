// pages/game/game.js

// 定义棋盘大小常量，便于未来修改
const BOARD_SIZE = 8;

Page({
  data: {
    board: [], // 棋盘数据
    currentPlayer: 'B', // 当前玩家，B表示黑棋，W表示白棋
    blackScore: 2, // 黑棋得分
    whiteScore: 2, // 白棋得分
    gameMode: '', // 游戏模式
    roomId: '', // 房间ID
    isCreator: false, // 是否是房间创建者
    gameStatus: 'playing', // 游戏状态：playing, ended
    opponentReady: false, // 对手是否准备就绪（多人模式）
    timer: null, // 计时
    remainingTime: 30, // 剩余时间（秒）
    showTimeWarning: false, // 是否显示时间警告
    validMoves: [], // 有效落子位置
    difficulty: 'normal', // 难度级别：easy, normal, hard
    showDifficultySelector: false // 是否显示难度选择器
  },

  onLoad: function(options) {
    console.log('游戏页面加载中，options =', options);
    // 获取游戏模式和相关参数
    this.setData({
      gameMode: options.mode || 'single',
      roomId: options.roomId || '',
      isCreator: options.isCreator === 'true' || false,
      difficulty: options.difficulty || 'normal'
    });
    
    // 根据游戏模式设置不同的逻辑
    if (this.data.gameMode === 'single') {
      console.log('单人游戏模式');
      // 直接初始化游戏，跳过难度选择对话框
      this.initGame();
    } else if (this.data.gameMode === 'room') {
      console.log(`房间模式，房间ID：${this.data.roomId}`);
      // 初始化游戏
      this.initGame();
      // 模拟等待对手加入
      if (this.data.isCreator) {
        this.waitForOpponent();
      } else {
        // 模拟通知房主有玩家加入
        this.notifyCreator();
      }
    }
  },
  
  onReady: function() {
    console.log('游戏页面渲染完成');
    // 延迟检查棋盘渲染状态
    setTimeout(() => {
      console.log('检查页面渲染后的棋盘状态：');
      console.log('当前棋盘数据类型：', Array.isArray(this.data.board) ? 'Array' : typeof this.data.board);
      if (Array.isArray(this.data.board) && this.data.board.length > 0) {
        console.log('棋盘行数：', this.data.board.length);
        console.log('第一行数据类型：', Array.isArray(this.data.board[0]) ? 'Array' : typeof this.data.board[0]);
        if (Array.isArray(this.data.board[0])) {
          console.log('第一行长度：', this.data.board[0].length);
          console.log('中心棋子状态确认：');
          console.log('board[3][3] =', this.data.board[3][3], '(类型:', typeof this.data.board[3][3], ')');
          console.log('board[3][4] =', this.data.board[3][4], '(类型:', typeof this.data.board[3][4], ')');
          console.log('board[4][3] =', this.data.board[4][3], '(类型:', typeof this.data.board[4][3], ')');
          console.log('board[4][4] =', this.data.board[4][4], '(类型:', typeof this.data.board[4][4], ')');
        }
      }
    }, 500);
  },
  
  // 显示难度选择对话框
  showDifficultySelector: function() {
    wx.showActionSheet({
      itemList: ['简单', '普通', '困难'],
      success: (res) => {
        let difficulty;
        switch (res.tapIndex) {
          case 0:
            difficulty = 'easy';
            break;
          case 1:
            difficulty = 'normal';
            break;
          case 2:
            difficulty = 'hard';
            break;
          default:
            difficulty = 'normal';
        }
        
        this.setData({ difficulty: difficulty });
        this.initGame();
      },
      fail: () => {
        // 如果用户取消选择，默认使用普通难度
        this.setData({ difficulty: 'normal' });
        this.initGame();
      }
    });
  },

  // 初始化游戏
  initGame: function() {
    // 创建并初始化棋盘
    const initializeBoard = () => {
      console.log('开始创建棋盘...');
      // 创建BOARD_SIZE x BOARD_SIZE的空棋盘，使用null表示空单元格
      const board = new Array(BOARD_SIZE);
      
      for (let i = 0; i < BOARD_SIZE; i++) {
        board[i] = new Array(BOARD_SIZE);
        for (let j = 0; j < BOARD_SIZE; j++) {
          board[i][j] = null;
        }
      }
      
      console.log('棋盘骨架创建完成，尺寸:', board.length, 'x', board[0]?.length);
      
      // 直接设置中心四个初始棋子
      board[3][3] = 'W';
      board[3][4] = 'B';
      board[4][3] = 'B';
      board[4][4] = 'W';
      
      // 额外验证所有棋子设置
      console.log('初始化棋盘后的详细状态：');
      for (let i = 0; i < BOARD_SIZE; i++) {
        if (!board[i]) {
          console.log(`行 ${i}: undefined`);
          continue;
        }
        let rowStr = '';
        for (let j = 0; j < BOARD_SIZE; j++) {
          rowStr += (board[i][j] || '.') + ' ';
        }
        console.log(`行 ${i}:`, rowStr);
      }
      
      return board;
    };
    
    // 打印初始化信息和调试日志
    console.log('开始初始化游戏棋盘');
    const board = initializeBoard();
    
    // 增强的棋盘有效性验证
    console.log('棋盘初始化完成，开始验证棋盘有效性：');
    console.log('棋盘是否存在:', !!board);
    console.log('棋盘是否为数组:', Array.isArray(board));
    if (Array.isArray(board)) {
      console.log('棋盘行数:', board.length);
      console.log('第一行是否存在:', !!board[0]);
      console.log('第一行是否为数组:', Array.isArray(board[0]));
      if (Array.isArray(board[0])) {
        console.log('每行长度:', board[0].length);
      }
    }
    
    // 验证中心棋子设置
    console.log('中心棋子状态：');
    console.log(`board[3][3] = ${board[3]?.[3]}`);
    console.log(`board[3][4] = ${board[3]?.[4]}`);
    console.log(`board[4][3] = ${board[4]?.[3]}`);
    console.log(`board[4][4] = ${board[4]?.[4]}`);
    
    // 先设置基础的board数据，确保页面有数据绑定
    this.setData({
      board: board || []
    });
    
    // 确保棋盘有效后再计算有效落子和设置完整游戏状态
    if (Array.isArray(board) && board.length === BOARD_SIZE && Array.isArray(board[0])) {
      console.log('棋盘有效，开始计算有效落子位置');
      const validMoves = this.calculateValidMoves(board, 'B');
      
      // 设置游戏初始状态
      this.setData({
        currentPlayer: 'B',
        blackScore: 2,
        whiteScore: 2,
        gameStatus: 'playing',
        validMoves,
        remainingTime: 30,
        showTimeWarning: false
      });
      
      // 启动游戏计时器
      this.startTimer();
    } else {
      console.error('棋盘初始化失败，无法进行游戏');
      // 设置错误状态
      this.setData({
        gameStatus: 'error',
        currentPlayer: 'B',
        blackScore: 0,
        whiteScore: 0
      });
      wx.showToast({
        title: '游戏初始化失败',
        icon: 'error'
      });
    }
  },

  // 计算有效落子位置
  calculateValidMoves: function(board, player) {
    console.log('calculateValidMoves called with board:', board, 'player:', player);
    
    // 增强的防御性检查
    if (!board || !Array.isArray(board)) {
      console.error('calculateValidMoves: 无效的棋盘对象');
      return [];
    }
    
    const validMoves = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
      // 检查当前行是否存在
      if (!board[i] || !Array.isArray(board[i])) {
        console.warn(`calculateValidMoves: 棋盘行 ${i} 不存在或不是数组`);
        continue;
      }
      
      for (let j = 0; j < BOARD_SIZE; j++) {
        // 确保在调用isValidMove之前，棋盘和索引都是有效的
        if (this.isValidMove(board, i, j, player)) {
          validMoves.push({row: i, col: j});
        }
      }
    }
    
    console.log('计算完成，有效落子数量:', validMoves.length);
    return validMoves;
  },

  // 检查指定位置是否是有效的落子位置
  isValidMove: function(board, row, col, player) {
    // 添加详细日志记录，帮助调试
    console.log(`isValidMove called with: row=${row}, col=${col}, player=${player}`);
    console.log('board类型:', typeof board, '是否数组:', Array.isArray(board));
    if (Array.isArray(board)) {
      console.log('board长度:', board.length);
      console.log(`board[${row}]是否存在:`, row in board, '类型:', typeof board[row]);
    }
    
    // 增强的防御性检查：确保board是有效的二维数组，且行列索引在有效范围内
    if (!board || !Array.isArray(board) || row < 0 || row >= BOARD_SIZE || !board[row] || !Array.isArray(board[row]) || col < 0 || col >= BOARD_SIZE || col >= board[row].length) {
      console.log('防御性检查失败，无效的棋盘位置');
      return false;
    }
    
    // 检查位置是否为空
    if (board[row][col] !== null) {
      console.log(`位置(${row},${col})不为空，值为:`, board[row][col]);
      return false;
    }
    
    const directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],           [0, 1],
      [1, -1],  [1, 0],  [1, 1]
    ];
    
    const opponent = player === 'B' ? 'W' : 'B';
    
    // 检查所有八个方向
    for (let [dx, dy] of directions) {
      let x = row + dx;
      let y = col + dy;
      let hasOpponent = false;
      
      // 连续检查对手棋子
      while (this._isValidBoardPosition(board, x, y) && board[x][y] === opponent) {
        x += dx;
        y += dy;
        hasOpponent = true;
      }
      
      // 如果在连续对手棋子后有自己的棋子，则为有效落子
      if (hasOpponent && this._isValidBoardPosition(board, x, y) && board[x][y] === player) {
        return true;
      }
    }
    
    return false;
  },
  
  // 辅助方法：检查棋盘位置是否有效
  _isValidBoardPosition: function(board, row, col) {
    return board && 
           Array.isArray(board) && 
           row >= 0 && 
           row < BOARD_SIZE && 
           board[row] && 
           Array.isArray(board[row]) && 
           col >= 0 && 
           col < BOARD_SIZE && 
           col < board[row].length;
  },
  
  // 用于WXML模板调用的辅助方法，检查当前棋盘上指定位置是否是有效落子位置
  isValidMoveForTemplate: function(row, col, player) {
    return this.isValidMove(this.data.board, row, col, player);
  },

  // 处理单元格点击事件
  onCellTap: function(e) {
    if (this.data.gameStatus !== 'playing') {
      return;
    }
    
    // 检查是否轮到当前玩家下棋
    const row = e.currentTarget.dataset.row;
    const col = e.currentTarget.dataset.col;
    
    if (!this.isValidMove(this.data.board, row, col, this.data.currentPlayer)) {
      wx.showToast({
        title: '无效的落子位置',
        icon: 'none'
      });
      return;
    }
    
    this.makeMove(row, col);
    this.updateScore();
    
    // 切换玩家并检查下一玩家是否有有效落子
    const nextPlayer = this.data.currentPlayer === 'B' ? 'W' : 'B';
    const nextValidMoves = this.calculateValidMoves(this.data.board, nextPlayer);
    
    // 重置计时器
    this.resetTimer();
    
    // 检查游戏是否结束（双方都无棋可下）
    if (nextValidMoves.length === 0) {
      const currentPlayer = this.data.currentPlayer;
      const currentValidMoves = this.calculateValidMoves(this.data.board, currentPlayer);
      
      if (currentValidMoves.length === 0) {
        this.endGame();
        return;
      } else {
        wx.showToast({
          title: nextPlayer === 'B' ? '黑棋无有效落子' : '白棋无有效落子',
          icon: 'none'
        });
        // 保持当前玩家不变，更新有效落子位置
        this.setData({
          validMoves: currentValidMoves
        });
      }
    } else {
      // 正常切换玩家
      this.setData({
        currentPlayer: nextPlayer,
        validMoves: nextValidMoves
      });
      
      // 如果是单人游戏且轮到电脑下棋
      if (this.data.gameMode === 'single' && nextPlayer === 'W') {
        // 延迟一下，让用户感觉是电脑在思考
        setTimeout(() => {
          this.computerMove();
        }, 800);
      }
    }
  },

  // 执行落子操作
  makeMove: function(row, col) {
    console.log(`执行落子操作：行=${row}，列=${col}，玩家=${this.data.currentPlayer}`);
    
    // 防御性检查
    if (row < 0 || 
        row >= BOARD_SIZE || 
        col < 0 || 
        col >= BOARD_SIZE) {
      console.error('无效的落子位置：超出棋盘范围');
      return;
    }
    
    // 安全地复制当前棋盘，避免直接修改this.data
    const board = this.copyBoard(this.data.board);
    const currentPlayer = this.data.currentPlayer;
    const opponent = currentPlayer === 'B' ? 'W' : 'B';
    
    // 检查并执行落子
    if (board[row] && board[row][col] === null) {
      board[row][col] = currentPlayer;
      console.log(`落子后，board[${row}][${col}] =`, board[row][col]);
      
      const directions = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1],           [0, 1],
        [1, -1],  [1, 0],  [1, 1]
      ];
      
      // 检查所有方向，翻转符合条件的棋子
      for (let [dx, dy] of directions) {
        let x = row + dx;
        let y = col + dy;
        let toFlip = [];
        
        // 记录需要翻转的棋子
        while (x >= 0 && 
               x < BOARD_SIZE && 
               y >= 0 && 
               y < BOARD_SIZE && 
               board[x] && 
               y < board[x].length && 
               board[x][y] === opponent) {
          toFlip.push([x, y]);
          x += dx;
          y += dy;
        }
        
        // 如果在对手棋子的后面有自己的棋子，执行翻转
        if (x >= 0 && 
            x < BOARD_SIZE && 
            y >= 0 && 
            y < BOARD_SIZE && 
            board[x] && 
            y < board[x].length && 
            board[x][y] === currentPlayer) {
          for (let [flipX, flipY] of toFlip) {
            if (board[flipX] && 
                  flipY >= 0 && 
                  flipY < BOARD_SIZE && 
                  flipY < board[flipX].length) {
              board[flipX][flipY] = currentPlayer;
            }
          }
        }
      }
    } else {
      console.error('无效的落子位置：位置不为空或超出范围');
      return;
    }
    
    // 调试日志：验证棋盘数据完整性
    console.log('准备更新棋盘数据到视图');
    // 检查是否有非null和非空字符串的棋子
    let pieceCount = 0;
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (board[i][j] === 'B' || board[i][j] === 'W') {
          pieceCount++;
        }
      }
    }
    console.log(`当前棋盘棋子总数：${pieceCount}`);
    
    this.setData({ board: board });
    console.log('棋盘数据已更新到视图');
  },

  // 电脑AI落子 - 使用Minimax算法配合Alpha-Beta剪枝
  computerMove: function() {
    const validMoves = this.data.validMoves;
    
    if (validMoves.length === 0) {
      return;
    }
    
    // 根据难度设置搜索深度
    let depth;
    switch (this.data.difficulty) {
      case 'easy':
        depth = 2; // 简单难度：搜索深度为2
        break;
      case 'hard':
        depth = 5; // 困难难度：搜索深度为5
        break;
      case 'normal':
      default:
        depth = 3; // 普通难度：搜索深度为3
    }
    
    console.log(`AI思考中，难度：${this.data.difficulty}，搜索深度：${depth}`);
    
    // 开始计时，模拟思考延迟
    const startTime = Date.now();
    
    // 使用Minimax算法选择最佳落子
    let bestScore = -Infinity;
    let bestMove = null;
    
    // 为每个有效落子评分
    for (let move of validMoves) {
      // 创建临时棋盘进行模拟落子
      const tempBoard = this.copyBoard(this.data.board);
      this.simulateMove(tempBoard, move.row, move.col, 'W');
      
      // 对模拟落子后的局面进行评估
      const score = this.minimax(tempBoard, depth - 1, -Infinity, Infinity, false);
      
      // 选择得分最高的落子
      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
    }
    
    // 确保有选择的落子
    if (!bestMove && validMoves.length > 0) {
      bestMove = validMoves[0];
    }
    
    // 计算思考时间
    const thinkingTime = Date.now() - startTime;
    console.log(`AI思考完成，用时：${thinkingTime}ms`);
    
    // 确保AI有一定的思考延迟，增强用户体验
    const delay = Math.max(300, 1000 - thinkingTime);
    
    setTimeout(() => {
      // 执行选中的落子
      this.makeMove(bestMove.row, bestMove.col);
      this.updateScore();
      
      // 切换回玩家
      const nextPlayer = 'B';
      const nextValidMoves = this.calculateValidMoves(this.data.board, nextPlayer);
      
      // 重置计时器
      this.resetTimer();
      
      if (nextValidMoves.length === 0) {
        const currentPlayer = 'W'; // 电脑
        const currentValidMoves = this.calculateValidMoves(this.data.board, currentPlayer);
        
        if (currentValidMoves.length === 0) {
          this.endGame();
          return;
        } else {
          wx.showToast({
            title: '您无有效落子',
            icon: 'none'
          });
          // 电脑继续下棋
          setTimeout(() => {
            this.computerMove();
          }, 800);
        }
      } else {
        this.setData({
          currentPlayer: nextPlayer,
          validMoves: nextValidMoves
        });
      }
    }, delay);
  },
  
  // Minimax算法配合Alpha-Beta剪枝
  minimax: function(board, depth, alpha, beta, isMaximizingPlayer) {
    // 到达搜索深度或游戏结束时，评估当前局面
    if (depth === 0) {
      return this.evaluateBoard(board);
    }
    
    // 获取当前玩家和对手
    const currentPlayer = isMaximizingPlayer ? 'W' : 'B';
    const opponent = isMaximizingPlayer ? 'B' : 'W';
    
    // 计算当前玩家的有效落子
    const validMoves = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
      for (let j = 0; j < BOARD_SIZE; j++) {
        if (this.isValidMoveForBoard(board, i, j, currentPlayer)) {
          validMoves.push({row: i, col: j});
        }
      }
    }
    
    // 如果没有有效落子，检查对手是否也没有有效落子
    if (validMoves.length === 0) {
      const opponentValidMoves = [];
      for (let i = 0; i < BOARD_SIZE; i++) {
        for (let j = 0; j < BOARD_SIZE; j++) {
          if (this.isValidMoveForBoard(board, i, j, opponent)) {
            opponentValidMoves.push({row: i, col: j});
          }
        }
      }
      
      // 如果双方都没有有效落子，游戏结束，评估局面
      if (opponentValidMoves.length === 0) {
        return this.evaluateBoard(board);
      }
      
      // 否则跳过当前玩家，继续搜索
      return this.minimax(board, depth - 1, alpha, beta, !isMaximizingPlayer);
    }
    
    if (isMaximizingPlayer) {
      // AI玩家（最大化）
      let maxScore = -Infinity;
      for (let move of validMoves) {
        const tempBoard = this.copyBoard(board);
        this.simulateMove(tempBoard, move.row, move.col, currentPlayer);
        const score = this.minimax(tempBoard, depth - 1, alpha, beta, false);
        maxScore = Math.max(maxScore, score);
        alpha = Math.max(alpha, score);
        
        // Alpha-Beta剪枝
        if (beta <= alpha) {
          break;
        }
      }
      return maxScore;
    } else {
      // 人类玩家（最小化）
      let minScore = Infinity;
      for (let move of validMoves) {
        const tempBoard = this.copyBoard(board);
        this.simulateMove(tempBoard, move.row, move.col, currentPlayer);
        const score = this.minimax(tempBoard, depth - 1, alpha, beta, true);
        minScore = Math.min(minScore, score);
        beta = Math.min(beta, score);
        
        // Alpha-Beta剪枝
        if (beta <= alpha) {
          break;
        }
      }
      return minScore;
    }
  },
  
  // 评估棋盘局面的得分
  evaluateBoard: function(board) {
    // 防御性检查：确保board是有效的二维数组
    if (!board || 
        !Array.isArray(board)) {
      console.error('评估棋盘失败：无效的棋盘数据');
      return 0;
    }
    
    // 定义棋盘位置权重
    const weights = [
      [120, -20,  20,   5,   5,  20, -20, 120],
      [-20, -40,  -5,  -5,  -5,  -5, -40, -20],
      [ 20,  -5,  15,   3,   3,  15,  -5,  20],
      [  5,  -5,   3,   3,   3,   3,  -5,   5],
      [  5,  -5,   3,   3,   3,   3,  -5,   5],
      [ 20,  -5,  15,   3,   3,  15,  -5,  20],
      [-20, -40,  -5,  -5,  -5,  -5, -40, -20],
      [120, -20,  20,   5,   5,  20, -20, 120]
    ];
    
    let score = 0;
    let blackCount = 0;
    let whiteCount = 0;
    let blackMobility = 0;
    let whiteMobility = 0;
    
    // 计算棋子数量和位置得分，添加防御性检查
    for (let i = 0; i < BOARD_SIZE; i++) {
      // 确保当前行存在
      if (!board[i] || 
          !Array.isArray(board[i])) {
        continue;
      }
      
      for (let j = 0; j < BOARD_SIZE; j++) {
        // 防御性检查：确保单元格存在
        if (j >= board[i].length) {
          continue;
        }
        
        if (board[i][j] === 'B') {
          score -= weights[i][j]; // 黑棋是对手，得分减
          blackCount++;
        } else if (board[i][j] === 'W') {
          score += weights[i][j]; // 白棋是AI，得分加
          whiteCount++;
        }
        
        // 计算行动力（有效落子数量）
        if (this.isValidMoveForBoard(board, i, j, 'B')) {
          blackMobility++;
        }
        if (this.isValidMoveForBoard(board, i, j, 'W')) {
          whiteMobility++;
        }
      }
    }
    
    // 计算棋子数量差
    const countDiff = (whiteCount - blackCount) * 2; // 数量差异权重
    
    // 计算行动力差异
    let mobilityDiff = 0;
    if (blackMobility + whiteMobility > 0) {
      mobilityDiff = ((whiteMobility - blackMobility) / (blackMobility + whiteMobility)) * 10;
    }
    
    // 角落控制权重，添加防御性检查
    const cornerWeights = 25;
    let cornerScore = 0;
    const corners = [[0,0], [0,BOARD_SIZE-1], [BOARD_SIZE-1,0], [BOARD_SIZE-1,BOARD_SIZE-1]];
    for (let [i, j] of corners) {
      // 防御性检查：确保角落位置有效
      if (board[i] && 
          j < board[i].length && 
          board[i][j] === 'W') {
        cornerScore += cornerWeights;
      } else if (board[i] && 
                 j < board[i].length && 
                 board[i][j] === 'B') {
        cornerScore -= cornerWeights;
      }
    }
    
    // 根据游戏阶段调整权重
    const totalPieces = blackCount + whiteCount;
    let stageWeight = 1;
    
    if (totalPieces < 20) {
      // 早期：位置权重最重要
      stageWeight = 0.6;
    } else if (totalPieces > 50) {
      // 晚期：数量最重要
      stageWeight = 1.5;
    }
    
    // 组合各项得分
    return score * stageWeight + countDiff + mobilityDiff + cornerScore;
  },
  
  // 复制棋盘
  copyBoard: function(board) {
    const newBoard = [];
    for (let i = 0; i < BOARD_SIZE; i++) {
      newBoard[i] = [...board[i]];
    }
    return newBoard;
  },
  
  // 在指定棋盘上模拟落子
  simulateMove: function(board, row, col, player) {
    // 防御性检查
    if (!board || 
        !Array.isArray(board) || 
        row < 0 || 
        row >= BOARD_SIZE || 
        !board[row] || 
        !Array.isArray(board[row]) || 
        col < 0 || 
        col >= BOARD_SIZE || 
        col >= board[row].length) {
      console.error('模拟落子失败：无效的棋盘数据或位置');
      return;
    }
    
    const opponent = player === 'B' ? 'W' : 'B';
    
    board[row][col] = player;
    
    const directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],           [0, 1],
      [1, -1],  [1, 0],  [1, 1]
    ];
    
    // 检查所有方向，翻转符合条件的棋子
    for (let [dx, dy] of directions) {
      let x = row + dx;
      let y = col + dy;
      let toFlip = [];
      
      // 记录需要翻转的棋子，添加防御性检查
        while (x >= 0 && 
               x < BOARD_SIZE && 
               y >= 0 && 
               y < BOARD_SIZE && 
               board[x] && 
               y < board[x].length && 
               board[x][y] === opponent) {
        toFlip.push([x, y]);
        x += dx;
        y += dy;
      }
      
      // 如果在对手棋子的后面有自己的棋子，执行翻转，添加防御性检查
        if (x >= 0 && 
            x < BOARD_SIZE && 
            y >= 0 && 
            y < BOARD_SIZE && 
            board[x] && 
            y < board[x].length && 
            board[x][y] === player) {
        for (let [flipX, flipY] of toFlip) {
          if (board[flipX] && 
                  flipY >= 0 && 
                  flipY < BOARD_SIZE && 
                  flipY < board[flipX].length) {
            board[flipX][flipY] = player;
          }
        }
      }
    }
  },
  
  // 检查指定棋盘上某个位置是否是有效的落子位置
  isValidMoveForBoard: function(board, row, col, player) {
    // 确保board是有效的二维数组
    if (!board || 
        !Array.isArray(board) || 
        row < 0 || 
        row >= BOARD_SIZE || 
        !board[row] || 
        !Array.isArray(board[row]) || 
        col < 0 || 
        col >= BOARD_SIZE || 
        col >= board[row].length || 
        board[row][col] !== null) {
      return false;
    }
    
    // 检查是否有有效的翻转方向
    const directions = [
      [-1, -1], [-1, 0], [-1, 1],
      [0, -1],           [0, 1],
      [1, -1],  [1, 0],  [1, 1]
    ];
    
    const opponent = player === 'B' ? 'W' : 'B';
    
    for (let [dx, dy] of directions) {
      let x = row + dx;
      let y = col + dy;
      let hasOpponent = false;
      
      // 检查这个方向上是否有对手的棋子
        while (x >= 0 && 
               x < BOARD_SIZE && 
               y >= 0 && 
               y < BOARD_SIZE && 
               board[x] && 
               y < board[x].length && 
               board[x][y] === opponent) {
        x += dx;
        y += dy;
        hasOpponent = true;
      }
      
      // 如果在对手棋子的后面有自己的棋子，那么这是一个有效的落子位置，添加防御性检查
        if (hasOpponent && 
            x >= 0 && 
            x < BOARD_SIZE && 
            y >= 0 && 
            y < BOARD_SIZE && 
            board[x] && 
            y < board[x].length && 
            board[x][y] === player) {
        return true;
      }
    }
    
    return false;
  },

  // 更新得分
  updateScore: function() {
    const board = this.data.board;
    let blackScore = 0;
    let whiteScore = 0;
    
    // 防御性检查：确保board是有效的二维数组
    if (!board || 
        !Array.isArray(board)) {
      console.error('更新得分失败：无效的棋盘数据');
      return;
    }
    
    for (let i = 0; i < BOARD_SIZE; i++) {
      // 确保当前行存在
      if (!board[i] || 
          !Array.isArray(board[i])) {
        continue;
      }
      
      for (let j = 0; j < BOARD_SIZE; j++) {
        // 防御性检查：确保单元格存在
        if (j >= board[i].length) {
          continue;
        }
        
        // 明确检查棋子类型，忽略null值
        if (board[i][j] === 'B') {
          blackScore++;
        } else if (board[i][j] === 'W') {
          whiteScore++;
        }
      }
    }
    
    this.setData({
      blackScore: blackScore,
      whiteScore: whiteScore
    });
  },

  // 游戏结束处理
  endGame: function() {
    this.setData({ gameStatus: 'ended' });
    this.stopTimer();
    
    const winner = this.data.blackScore > this.data.whiteScore ? '黑棋' : this.data.blackScore < this.data.whiteScore ? '白棋' : '平局';
    let message;
    let title;
    
    if (this.data.gameMode === 'single') {
      // 单人游戏特殊处理
      if (winner === 'B') {
        title = '恭喜胜利';
        message = `您获得了胜利！\n您：${this.data.blackScore} 子\n电脑：${this.data.whiteScore} 子`;
      } else if (winner === 'W') {
        title = '游戏结束';
        message = `很遗憾，您输了！\n您：${this.data.blackScore} 子\n电脑：${this.data.whiteScore} 子`;
      } else {
        title = '游戏结束';
        message = `本局为平局！\n您：${this.data.blackScore} 子\n电脑：${this.data.whiteScore} 子`;
      }
    } else {
      // 多人游戏
      if (winner === '平局') {
        title = '游戏结束';
        message = `本局为平局！\n黑棋：${this.data.blackScore} 子\n白棋：${this.data.whiteScore} 子`;
      } else {
        title = '游戏结束';
        message = `${winner}获胜！\n黑棋：${this.data.blackScore} 子\n白棋：${this.data.whiteScore} 子`;
      }
    }
    
    wx.showModal({
      title: title,
      content: message,
      showCancel: true,
      cancelText: '返回首页',
      confirmText: '再来一局',
      success: (res) => {
        if (res.confirm) {
          this.initGame();
        } else if (res.cancel) {
          wx.navigateBack();
        }
      }
    });
  },

  // 重新开始游戏
  restartGame: function() {
    wx.showModal({
      title: '确认重新开始',
      content: '确定要重新开始游戏吗？',
      success: (res) => {
        if (res.confirm) {
          if (this.data.gameMode === 'single') {
            // 单人模式下重新显示难度选择
            this.showDifficultySelector();
          } else {
            this.initGame();
          }
        }
      }
    });
  },

  // 退出游戏
  exitGame: function() {
    wx.showModal({
      title: '确认退出',
      content: '确定要退出游戏吗？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateBack();
        }
      }
    });
  },

  // 开始计时
  startTimer: function() {
    this.stopTimer(); // 先停止之前的计时器
    
    this.setData({
      remainingTime: 30,
      showTimeWarning: false
    });
    
    this.data.timer = setInterval(() => {
      const remainingTime = this.data.remainingTime - 1;
      
      if (remainingTime <= 0) {
        // 超时，自动切换玩家
        this.handleTimeout();
        return;
      }
      
      this.setData({
        remainingTime: remainingTime,
        showTimeWarning: remainingTime <= 5 // 最后5秒显示警告
      });
    }, 1000);
  },

  // 重置计时器
  resetTimer: function() {
    this.startTimer();
  },

  // 停止计时器
  stopTimer: function() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
      this.data.timer = null;
    }
  },

  // 处理超时
  handleTimeout: function() {
    this.stopTimer();
    
    wx.showToast({
      title: '超时，自动切换玩家',
      icon: 'none'
    });
    
    // 切换玩家并检查下一玩家是否有有效落子
    const nextPlayer = this.data.currentPlayer === 'B' ? 'W' : 'B';
    const nextValidMoves = this.calculateValidMoves(this.data.board, nextPlayer);
    
    if (nextValidMoves.length === 0) {
      const currentPlayer = this.data.currentPlayer;
      const currentValidMoves = this.calculateValidMoves(this.data.board, currentPlayer);
      
      if (currentValidMoves.length === 0) {
        this.endGame();
      } else {
        // 保持当前玩家不变
        this.setData({
          validMoves: currentValidMoves
        });
        this.startTimer();
      }
    } else {
      // 切换玩家
      this.setData({
        currentPlayer: nextPlayer,
        validMoves: nextValidMoves
      });
      
      // 如果是单人游戏且轮到电脑下棋
      if (this.data.gameMode === 'single' && nextPlayer === 'W') {
        // 不使用固定延迟，让computerMove函数内部处理延迟
        this.computerMove();
      } else {
        this.startTimer();
      }
    }
  },

  // 等待对手加入（模拟）
  waitForOpponent: function() {
    wx.showLoading({
      title: '等待对手加入...',
    });
    
    // 模拟对手加入
    setTimeout(() => {
      wx.hideLoading();
      this.setData({ opponentReady: true });
      wx.showToast({
        title: '对手已加入，游戏开始！',
        icon: 'success'
      });
    }, 2000);
  },

  // 通知房主（模拟）
  notifyCreator: function() {
    this.setData({ opponentReady: true });
  },

  onUnload: function() {
    // 页面卸载时清理计时器
    this.stopTimer();
  }
});