import { use, useRef, useState } from "react";

function App() {
    const [config, setConfig] = useState({
        image: 'https://picsum.photos/400/400?random=1',
        level: '3'
    });
    const [broadConfig, setBroadConfig] = useState({
        moveNum: 0,
        time: 0
    });

    const timer = useRef(null);// 定时器
    const temp = useRef(null); // 临时变量，存储拖动事件对象
    const pieces = useRef([]); // 存储拼图块元素的引用
    const piecesCompleteStatus = useRef([]); // 存储拼图块完成状态的引用
    const puzzleRef = useRef(null);
    // 图片库 - 使用 Picsum 随机图片服务
    const images = [
        'https://picsum.photos/400/400?random=1',
        'https://picsum.photos/400/400?random=2',
        'https://picsum.photos/400/400?random=3',
        'https://picsum.photos/400/400?random=4',
        'https://picsum.photos/400/400?random=5'
    ];

    const handleDragstart = (e, row, col) => {
        temp.current = e;
        e.dataTransfer.setData('text/plain', JSON.stringify({ row, col })); // 存储块的索引
        e.dataTransfer.effectAllowed = 'move';
    }

    const handleDragover = (e) => {
        e.preventDefault(); // 允许放置
        e.dataTransfer.dropEffect = 'move';
    }

    const handleDropenter = (e) => {
        e.preventDefault();
    }

    const handleDrop = (e, row, col, piece) => {
        e.preventDefault();
        const data = JSON.parse(e.dataTransfer.getData('text/plain'));
        console.log('拖动数据：', data);
        if (data.row === row && data.col === col) {
            return; // 拖动到自己，不交换
        }
        // 交换背景位置和行列信息
        const tempBgPos = piece.style.backgroundPosition;
        piece.style.backgroundPosition = temp.current.target.style.backgroundPosition;
        temp.current.target.style.backgroundPosition = tempBgPos;

        // 交换行列信息
        const tempRow = piece.dataset.row;
        const tempCol = piece.dataset.col;
        piece.dataset.row = temp.current.target.dataset.row;
        piece.dataset.col = temp.current.target.dataset.col;
        temp.current.target.dataset.row = tempRow;
        temp.current.target.dataset.col = tempCol;
    }

    const handleDragend = (e) => {
        setBroadConfig(prev => ({ ...prev, moveNum: prev.moveNum + 1 })); // 增加移动次数
        // 检查是否完成
        const completeList = piecesCompleteStatus.current.map(p => `${p.dataset.row}-${p.dataset.col}`);
        const piecesList = pieces.current.map(p => `${p.dataset.row}-${p.dataset.col}`);
        if (completeList.join(',') === piecesList.join(',')) {
            clearInterval(timer.current); // 停止计时器
            console.log(`恭喜完成！总移动次数：${document.querySelector('#move-record').textContent}，总时间：${document.querySelector('#timer').textContent}秒`);
        }
    }

    // 打乱逻辑
    const CreatePuzzle = (config, puzzleElement) => {
        console.log(config, puzzleElement, '创建拼图参数');
        const { image, level } = config;
        const totalPieces = level * level;
        const puzzleWidth = puzzleElement.clientWidth - 20; // 减去内边距
        const puzzleHeight = puzzleElement.clientHeight - 20; // 减去内边距
        // 创建拼图块

        for (let i = 0; i < totalPieces; i++) {
            const piece = document.createElement('div');
            piece.className = 'puzzle-piece-item';
            piece.style.width = `${puzzleWidth / level}px`;
            piece.style.height = `${puzzleHeight / level}px`;
            piece.style.backgroundImage = `url(${image})`;
            // 计算背景位置
            const row = Math.floor(i / level);
            const col = i % level;
            // 存储行列信息
            piece.dataset.row = row;
            piece.dataset.col = col;
            piecesCompleteStatus.current.push({ dataset: { row, col } });
            piece.style.backgroundPosition = `-${col * (puzzleHeight / level)}px -${row * (puzzleWidth / level)}px`;
            // 拖动事件
            piece.draggable = true;
            piece.addEventListener('dragstart', (e) => handleDragstart(e, row, col));
            piece.addEventListener('dragover', handleDragover);
            piece.addEventListener('dropenter', handleDropenter);
            piece.addEventListener('drop', (e) => handleDrop(e, row, col, piece));
            piece.addEventListener('dragend', handleDragend);
            pieces.current.push(piece);
        }
        // 打乱顺序
        for (let i = pieces.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [pieces[i], pieces[j]] = [pieces[j], pieces[i]];
        }

        // 渲染到页面
        puzzleElement.innerHTML = '';
        pieces.current.forEach(piece => puzzleElement.appendChild(piece));
    }

    // 开始游戏
    const StartGame = () => {
        // 读取配置，初始化游戏状态
        // console.log("开始游戏，配置：", config);
        puzzleRef.current.innerHTML = '';
        pieces.current = [];
        piecesCompleteStatus.current = [];

        timer.current && clearInterval(timer.current); // 清除之前的定时器
        setBroadConfig({ moveNum: 0, time: 0 });
        // 设置定时器
        timer.current = setInterval(() => {
            setBroadConfig(prev => ({ ...prev, time: prev.time + 1 }));
        }, 1000);
        // 清楚之前的拼图块
        // 根据配置创建拼图块，打乱顺序，渲染到页面
        CreatePuzzle(config, puzzleRef.current);
    };
    return (
        <div className="App">
            <div className="title">🧩拼图游戏</div>
            <div className="operation">
                <select className="image-select" value={config.image} onChange={(e) => setConfig({ ...config, image: e.target.value })}>
                    {
                        images.map((img, index) => (
                            <option key={index} value={img}>图片{index + 1}</option>
                        ))
                    }
                </select>
                <select className="level-select" value={config.level} onChange={(e) => setConfig({ ...config, level: e.target.value })}>
                    <option value="3">简单</option>
                    <option value="4">中等</option>
                    <option value="5">困难</option>
                </select>
                <button className="start-button" onClick={StartGame}>开始游戏</button>
            </div>
            <div className="game">
                <div className="puzzle">
                    <p>拼图区域</p>
                    <div className="puzzle-pieces" ref={puzzleRef}>
                    </div>
                    <div className="puzzle-board">
                        <div className="move-record" id="move-record">移动次数:{broadConfig.moveNum}</div>
                        <div className="timer" id="timer">计时器:{broadConfig.time}S</div>
                    </div>
                </div>
                <div className="preview">
                    <p>预览区域</p>
                    <div className="preview-image">
                        <img src={config.image} alt="预览图片" />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;