import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { FiPlus, FiTrash2, FiClock, FiZap, FiCheckCircle } from 'react-icons/fi';

const columns = {
	todo: { id: 'todo', title: '待做', icon: FiClock, color: '#ff00ff' },
	inProgress: { id: 'inProgress', title: '进行中', icon: FiZap, color: '#00ffff' },
	done: { id: 'done', title: '已完成', icon: FiCheckCircle, color: '#39ff14' },
};

const App = () => {
	const [todos, setTodos] = useState([]);
	const [todoItem, setTodoItem] = useState('');
	const [error, setError] = useState(false);
	const [activeColumn, setActiveColumn] = useState(null);

	const [tasksByColumn, setTasksByColumn] = useState({
		todo: [],
		inProgress: [],
		done: [],
	});

	useEffect(() => {
		const savedTodos = JSON.parse(localStorage.getItem('cyberTodos'));
		if (savedTodos) {
			setTodos(savedTodos);
			organizeTasks(savedTodos);
		}
	}, []);

	useEffect(() => {
		localStorage.setItem('cyberTodos', JSON.stringify(todos));
		organizeTasks(todos);
	}, [todos]);

	const organizeTasks = (allTodos) => {
		const organized = {
			todo: allTodos.filter(t => t.status === 'todo'),
			inProgress: allTodos.filter(t => t.status === 'inProgress'),
			done: allTodos.filter(t => t.status === 'done'),
		};
		setTasksByColumn(organized);
	};

	useEffect(() => {
		let adderror = setTimeout(() => {
			setError(false);
		}, 2000);
		return () => {
			clearTimeout(adderror);
		};
	}, [error]);

	const handleSubmit = (e) => {
		e.preventDefault();
		if (todoItem.trim()) {
			setError(false);
			let uniqueId =
				new Date().getTime().toString(36) + new Date().getUTCMilliseconds();
			let newTodoItem = {
				id: uniqueId,
				todo: todoItem,
				status: 'todo',
				createdAt: new Date().toISOString(),
			};
			setTodos([newTodoItem, ...todos]);
			setTodoItem('');
		} else {
			setError(true);
			setTodoItem('');
		}
	};

	const deleteTodo = (id) => {
		let newTodos = todos.filter((todo) => todo.id !== id);
		setTodos([...newTodos]);
	};

	const handleDragStart = (start) => {
		// 可以在这里添加额外的拖拽开始逻辑
	};

	const handleDragUpdate = (update) => {
		if (update.destination) {
			setActiveColumn(update.destination.droppableId);
		}
	};

	const handleDragEnd = (result) => {
		const { source, destination } = result;

		setActiveColumn(null);

		if (!destination) return;
		if (
			source.droppableId === destination.droppableId &&
			source.index === destination.index
		)
			return;

		const newTodos = [...todos];
		const taskIndex = newTodos.findIndex(t => t.id === result.draggableId);
		const task = newTodos[taskIndex];

		if (source.droppableId !== destination.droppableId) {
			task.status = destination.droppableId;
		}

		setTodos(newTodos);
	};

	const getStats = () => {
		const todo = todos.filter(t => t.status === 'todo').length;
		const inProgress = todos.filter(t => t.status === 'inProgress').length;
		const done = todos.filter(t => t.status === 'done').length;
		return { todo, inProgress, done, total: todos.length };
	};

	const stats = getStats();
	const today = new Date().toLocaleDateString('zh-CN', {
		weekday: 'long',
		year: 'numeric',
		month: 'long',
		day: 'numeric',
	});

	return (
		<div className="cyber-app">
			<div className="cyber-bg">
				<div className="scanline"></div>
				<div className="grid"></div>
			</div>

			<div className="cyber-header">
				<div className="cyber-title">
					<h1>
						<span className="neon-text">NEON</span>
						<span className="neon-text pink">BOARD</span>
					</h1>
					<p className="cyber-date">{today}</p>
				</div>

				<div className="cyber-form">
					<form onSubmit={handleSubmit} className="input-group">
						<input
							type="text"
							value={todoItem}
							className={`cyber-input ${error ? 'error' : ''}`}
							onChange={(e) => setTodoItem(e.target.value)}
							placeholder="输入新任务..."
						/>
						<button type="submit" className="cyber-btn">
							<FiPlus />
							<span>添加</span>
						</button>
					</form>
				</div>

				<div className="cyber-stats">
					<div className="stat-card">
						<div className="stat-value" style={{ color: columns.todo.color }}>
							{stats.todo.toString().padStart(2, '0')}
						</div>
						<div className="stat-label">待做</div>
					</div>
					<div className="stat-card">
						<div className="stat-value" style={{ color: columns.inProgress.color }}>
							{stats.inProgress.toString().padStart(2, '0')}
						</div>
						<div className="stat-label">进行中</div>
					</div>
					<div className="stat-card">
						<div className="stat-value" style={{ color: columns.done.color }}>
							{stats.done.toString().padStart(2, '0')}
						</div>
						<div className="stat-label">已完成</div>
					</div>
					<div className="stat-card">
						<div className="stat-value" style={{ color: '#ffffff' }}>
							{stats.total.toString().padStart(2, '0')}
						</div>
						<div className="stat-label">总计</div>
					</div>
				</div>
			</div>

			<DragDropContext
				onDragEnd={handleDragEnd}
				onDragStart={handleDragStart}
				onDragUpdate={handleDragUpdate}
			>
				<div className="cyber-columns">
					{Object.entries(columns).map(([key, column]) => (
						<div
							key={column.id}
							className={`cyber-column ${activeColumn === column.id ? 'active' : ''}`}
						>
							<div className="column-header" style={{ borderColor: column.color }}>
								<column.icon style={{ color: column.color }} />
								<h2 style={{ color: column.color }}>{column.title}</h2>
								<span className="task-count" style={{ backgroundColor: column.color }}>
									{tasksByColumn[column.id]?.length || 0}
								</span>
							</div>

							<Droppable droppableId={column.id}>
								{(provided, snapshot) => (
									<div
										{...provided.droppableProps}
										ref={provided.innerRef}
										className={`tasks-container ${snapshot.isDraggingOver ? 'drag-over' : ''}`}
										style={{
											boxShadow: snapshot.isDraggingOver ? `0 0 20px ${column.color}40` : 'none',
										}}
									>
										{tasksByColumn[column.id]?.map((task, index) => (
											<Draggable key={task.id} draggableId={task.id} index={index}>
												{(provided, snapshot) => (
													<div
														ref={provided.innerRef}
														{...provided.draggableProps}
														{...provided.dragHandleProps}
														className={`task-card ${snapshot.isDragging ? 'dragging' : ''} ${task.status === 'done' ? 'completed' : ''}`}
														style={{
															...provided.draggableProps.style,
															borderColor: columns[task.status].color,
														}}
													>
														<div className="task-glow" style={{ background: columns[task.status].color }}></div>
														<div className="task-content">
															<p className="task-text">{task.todo}</p>
															<div className="task-meta">
																<span className="task-id">ID: {task.id.slice(0, 6)}</span>
															</div>
														</div>
														<button
															className="delete-btn"
															onClick={() => deleteTodo(task.id)}
														>
															<FiTrash2 />
														</button>
													</div>
												)}
											</Draggable>
										))}
										{provided.placeholder}
										{tasksByColumn[column.id]?.length === 0 && (
											<div className="empty-state">
												<column.icon />
												<p>拖拽任务到这里</p>
											</div>
										)}
									</div>
								)}
							</Droppable>
						</div>
					))}
				</div>
			</DragDropContext>

			<div className="cyber-footer">
				<div className="footer-line"></div>
				<p>SYSTEM ONLINE // NEURAL LINK ACTIVE</p>
			</div>
		</div>
	);
};

export default App;
