import React, { useState } from 'react';
import styled, { createGlobalStyle, keyframes } from 'styled-components';
import { nanoid } from 'nanoid';
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
} from '@hello-pangea/dnd';

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

const initial: TodoItem[] = [];

const GlobalStyle = createGlobalStyle<{ $dark: boolean }>`
  *, *::before, *::after {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html, body {
    width: 100%;
    min-height: 100vh;
    overflow-x: hidden;
    background: ${(props) =>
      props.$dark
        ? 'linear-gradient(135deg, #060911 0%, #0d1321 50%, #090d16 100%)'
        : 'linear-gradient(135deg, #e0e7ff 0%, #f3e8ff 50%, #fae8ff 100%)'} !important;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    color: ${(props) => (props.$dark ? '#f1f5f9' : '#1e293b')};
    display: block !important;
    place-items: unset !important;
  }

  #root {
    width: 100%;
    min-height: 100vh;
    max-width: none !important;
    margin: 0 !important;
    padding: 0 !important;
    text-align: left !important;
  }
`;

const PageWrapper = styled.div`
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 32px 16px;
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`;

const AppCard = styled.div<{ $dark: boolean }>`
  width: 100%;
  max-width: 540px;
  margin: 0 auto;
  background: ${(props) =>
    props.$dark ? 'rgba(13, 19, 33, 0.95)' : 'rgba(255, 255, 255, 0.95)'};
  border-radius: 20px;
  padding: 32px;
  box-shadow: ${(props) =>
    props.$dark
      ? '0 25px 50px -12px rgba(0, 0, 0, 0.85)'
      : '0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)'};
  border: 1px solid
    ${(props) =>
      props.$dark ? 'rgba(30, 41, 59, 0.9)' : 'rgba(255, 255, 255, 0.8)'};
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
`;

const TitleGroup = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
`;

const Title = styled.h1<{ $dark: boolean }>`
  font-size: 1.75rem;
  font-weight: 700;
  line-height: 1.2;
  color: ${(props) => (props.$dark ? '#f8fafc' : '#0f172a')};
  letter-spacing: -0.025em;
`;

const Subtitle = styled.p<{ $dark: boolean }>`
  font-size: 0.875rem;
  color: ${(props) => (props.$dark ? '#94a3b8' : '#64748b')};
  margin-top: 4px;
`;

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`;

const ThemeToggle = styled.button<{ $dark: boolean }>`
  background: ${(props) => (props.$dark ? '#1e293b' : '#f1f5f9')};
  color: ${(props) => (props.$dark ? '#fbbf24' : '#475569')};
  border: 1px solid ${(props) => (props.$dark ? '#334155' : '#e2e8f0')};
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  cursor: pointer;

  &:hover {
    background: ${(props) => (props.$dark ? '#334155' : '#e2e8f0')};
  }
`;

const StatsBadge = styled.span<{ $dark: boolean }>`
  background: ${(props) => (props.$dark ? '#1e1b4b' : '#eef2ff')};
  color: ${(props) => (props.$dark ? '#a5b4fc' : '#4f46e5')};
  font-size: 0.8rem;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid ${(props) => (props.$dark ? '#3730a3' : '#c7d2fe')};
  white-space: nowrap;
`;

const TodoForm = styled.form`
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
`;

const Input = styled.input<{ $dark?: boolean }>`
  flex: 1;
  padding: 12px 16px;
  border: 2px solid ${(props) => (props.$dark ? '#1e293b' : '#e2e8f0')};
  border-radius: 12px;
  font-size: 0.95rem;
  color: ${(props) => (props.$dark ? '#f8fafc' : '#1e293b')};
  background-color: ${(props) => (props.$dark ? '#0f172a' : '#f8fafc')};
  outline: none;

  &::placeholder {
    color: ${(props) => (props.$dark ? '#475569' : '#94a3b8')};
  }

  &:focus {
    background-color: ${(props) => (props.$dark ? '#090d16' : '#ffffff')};
    border-color: #6366f1;
    box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.18);
  }
`;

const AddButton = styled.button`
  padding: 12px 22px;
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.25);

  &:hover {
    opacity: 0.95;
  }
`;

const TodoList = styled.ul`
  list-style: none;
  min-height: 60px;
`;

const EmptyState = styled.div<{ $dark: boolean }>`
  text-align: center;
  padding: 40px 20px;
  background: ${(props) => (props.$dark ? '#0f172a' : '#f8fafc')};
  border: 2px dashed ${(props) => (props.$dark ? '#1e293b' : '#e2e8f0')};
  border-radius: 14px;
  color: #64748b;
`;

const EmptyIcon = styled.div`
  font-size: 2rem;
  margin-bottom: 8px;
`;

const EmptyText = styled.p`
  font-size: 0.95rem;
  font-weight: 500;
`;

const TodoItemCard = styled.li.attrs<{
  $isDragging: boolean;
  $completed: boolean;
  $dark: boolean;
}>({})<
  React.LiHTMLAttributes<HTMLLIElement> & {
    $isDragging: boolean;
    $completed: boolean;
    $dark: boolean;
  }
>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  margin-bottom: 10px;
  background-color: ${(props) => {
    if (props.$dark) {
      return props.$isDragging
        ? '#1e1b4b'
        : props.$completed
          ? '#090d16'
          : '#0f172a';
    }
    return props.$isDragging
      ? '#eef2ff'
      : props.$completed
        ? '#f8fafc'
        : '#ffffff';
  }};
  border: 1.5px solid
    ${(props) =>
      props.$isDragging
        ? '#6366f1'
        : props.$dark
          ? '#1e293b'
          : '#e2e8f0'};
  border-radius: 12px;
  box-shadow: ${(props) =>
    props.$isDragging
      ? '0 12px 24px -4px rgba(99, 102, 241, 0.25)'
      : '0 2px 4px rgba(0, 0, 0, 0.04)'};
  user-select: none;
`;
const DragHandle = styled.span`
  color: #64748b;
  font-size: 1.1rem;
  cursor: grab;
  display: flex;
  align-items: center;
  padding: 2px;

  &:active {
    cursor: grabbing;
  }
`;

const Checkbox = styled.button<{ $completed: boolean; $dark: boolean }>`
  width: 22px;
  height: 22px;
  border-radius: 6px;
  border: 2px solid
    ${(props) =>
      props.$completed ? '#10b981' : props.$dark ? '#334155' : '#cbd5e1'};
  background-color: ${(props) => (props.$completed ? '#10b981' : 'transparent')};
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  cursor: pointer;
  flex-shrink: 0;
`;

const TodoText = styled.span<{ $completed: boolean; $dark: boolean }>`
  flex: 1;
  font-size: 0.98rem;
  cursor: pointer;
  word-break: break-word;
  text-decoration: ${(props) => (props.$completed ? 'line-through' : 'none')};
  color: ${(props) => {
    if (props.$completed) return props.$dark ? '#475569' : '#94a3b8';
    return props.$dark ? '#f1f5f9' : '#1e293b';
  }};
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 6px;
`;

const ActionButton = styled.button<{
  $variant: 'edit' | 'delete';
  $dark: boolean;
}>`
  background-color: ${(props) => {
    if (props.$dark) {
      return props.$variant === 'edit'
        ? 'rgba(245, 158, 11, 0.14)'
        : 'rgba(239, 68, 68, 0.14)';
    }
    return props.$variant === 'edit' ? '#fef3c7' : '#fee2e2';
  }};
  color: ${(props) => {
    if (props.$dark) {
      return props.$variant === 'edit' ? '#fbbf24' : '#f87171';
    }
    return props.$variant === 'edit' ? '#d97706' : '#dc2626';
  }};
  border: none;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
`;

const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background-color: rgba(2, 6, 23, 0.75);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 16px;
`;

const ModalBox = styled.div<{ $dark: boolean }>`
  background: ${(props) => (props.$dark ? '#0f172a' : '#ffffff')};
  border: 1px solid ${(props) => (props.$dark ? '#1e293b' : 'transparent')};
  padding: 28px;
  border-radius: 16px;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.65);
  animation: ${fadeIn} 0.18s ease-out;
`;

const ModalHeader = styled.h2<{ $dark: boolean }>`
  font-size: 1.25rem;
  font-weight: 700;
  color: ${(props) => (props.$dark ? '#f8fafc' : '#0f172a')};
  margin-bottom: 16px;
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
`;

const CancelButton = styled.button<{ $dark: boolean }>`
  padding: 10px 16px;
  background-color: ${(props) => (props.$dark ? '#1e293b' : '#f1f5f9')};
  color: ${(props) => (props.$dark ? '#cbd5e1' : '#475569')};
  border: none;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
`;

const SaveButton = styled.button`
  padding: 10px 18px;
  background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
`;

const reorder = (
  list: TodoItem[],
  startIndex: number,
  endIndex: number
): TodoItem[] => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);
  return result;
};

const removeItemAtIndex = (list: TodoItem[], index: number): TodoItem[] => {
  const result = Array.from(list);
  result.splice(index, 1);
  return result;
};
export default function App() {
  const [todos, setTodos] = useState<TodoItem[]>(initial);
  const [inputValue, setInputValue] = useState<string>('');
  const [editDialogTodoId, setEditDialogTodoId] = useState<string | null>(null);
  const [editInputText, setEditInputText] = useState<string>('');
  const [darkMode, setDarkMode] = useState<boolean>(false);

  const isEditDialogOpen = editDialogTodoId !== null;
  const completedCount = todos.filter((t) => t.completed).length;

  const handleAddTodo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    const newTodo: TodoItem = {
      id: nanoid(),
      text: trimmed,
      completed: false,
    };

    setTodos((prevTodos) => [...prevTodos, newTodo]);
    setInputValue('');
  };

  const toggleTodo = (id: string) => {
    setTodos((prevTodos) =>
      prevTodos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const handleDeleteTodo = (
    e: React.MouseEvent<HTMLButtonElement>,
    index: number
  ) => {
    e.stopPropagation();
    setTodos((prevTodos) => removeItemAtIndex(prevTodos, index));
  };

  const handleOpenEditDialog = (
    e: React.MouseEvent<HTMLButtonElement>,
    item: TodoItem
  ) => {
    e.stopPropagation();
    setEditDialogTodoId(item.id);
    setEditInputText(item.text);
  };

  const handleCloseEditDialog = () => {
    setEditDialogTodoId(null);
    setEditInputText('');
  };

  const handleSaveEdit = () => {
    if (!editDialogTodoId || editInputText.trim() === '') return;

    setTodos((prevItems) =>
      prevItems.map((item) =>
        item.id === editDialogTodoId
          ? { ...item, text: editInputText.trim() }
          : item
      )
    );

    handleCloseEditDialog();
  };

  const onDragEnd = (result: DropResult) => {
    const { destination, source } = result;
    if (!destination || destination.index === source.index) return;

    setTodos((prevTodos) => reorder(prevTodos, source.index, destination.index));
  };

  return (
    <>
      <GlobalStyle $dark={darkMode} />
      <PageWrapper>
        <AppCard $dark={darkMode}>
          <Header>
            <TitleGroup>
              <Title $dark={darkMode}>Görevlerim</Title>
              <Subtitle $dark={darkMode}>
                Sürükle-bırak ile önceliklerini sırala
              </Subtitle>
            </TitleGroup>

            <HeaderActions>
              {todos.length > 0 && (
                <StatsBadge $dark={darkMode}>
                  {completedCount} / {todos.length}
                </StatsBadge>
              )}
              <ThemeToggle
                type="button"
                $dark={darkMode}
                onClick={() => setDarkMode((prev) => !prev)}
                title={darkMode ? 'Gündüz Teması' : 'Gece Teması'}
              >
                {darkMode ? '☀️' : '🌙'}
              </ThemeToggle>
            </HeaderActions>
          </Header>

          <TodoForm onSubmit={handleAddTodo}>
            <Input
              $dark={darkMode}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Bugün ne yapmayı planlıyorsun?"
              required
            />
            <AddButton type="submit">Ekle</AddButton>
          </TodoForm>

          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="todos-list">
              {(provided) => (
                <TodoList {...provided.droppableProps} ref={provided.innerRef}>
                  {todos.length === 0 ? (
                    <EmptyState $dark={darkMode}>
                      <EmptyIcon>📝</EmptyIcon>
                      <EmptyText>
                        Listen şu an boş. Yukarıdan ilk görevini ekleyebilirsin!
                      </EmptyText>
                    </EmptyState>
                  ) : (
                    todos.map((todo, index) => (
                      <Draggable
                        key={todo.id}
                        draggableId={todo.id}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <TodoItemCard
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            $isDragging={snapshot.isDragging}
                            $completed={todo.completed}
                            $dark={darkMode}
                          >
                            <DragHandle
                              {...provided.dragHandleProps}
                              title="Sıralamak için sürükle"
                            >
                              ⋮⋮
                            </DragHandle>

                            <Checkbox
                              type="button"
                              $completed={todo.completed}
                              $dark={darkMode}
                              onClick={() => toggleTodo(todo.id)}
                              aria-label="Tamamlandı olarak işaretle"
                            >
                              {todo.completed ? '✓' : ''}
                            </Checkbox>

                            <TodoText
                              onClick={() => toggleTodo(todo.id)}
                              $completed={todo.completed}
                              $dark={darkMode}
                            >
                              {todo.text}
                            </TodoText>

                            <ButtonGroup>
                              <ActionButton
                                type="button"
                                $variant="edit"
                                $dark={darkMode}
                                onClick={(e) => handleOpenEditDialog(e, todo)}
                              >
                                Düzenle
                              </ActionButton>
                              <ActionButton
                                type="button"
                                $variant="delete"
                                $dark={darkMode}
                                onClick={(e) => handleDeleteTodo(e, index)}
                              >
                                Sil
                              </ActionButton>
                            </ButtonGroup>
                          </TodoItemCard>
                        )}
                      </Draggable>
                    ))
                  )}
                  {provided.placeholder}
                </TodoList>
              )}
            </Droppable>
          </DragDropContext>

          {isEditDialogOpen && (
            <ModalOverlay onClick={handleCloseEditDialog}>
              <ModalBox $dark={darkMode} onClick={(e) => e.stopPropagation()}>
                <ModalHeader $dark={darkMode}>Görevi Düzenle</ModalHeader>
                <Input
                  $dark={darkMode}
                  style={{ width: '100%' }}
                  type="text"
                  value={editInputText}
                  onChange={(e) => setEditInputText(e.target.value)}
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                    if (e.key === 'Enter') handleSaveEdit();
                    if (e.key === 'Escape') handleCloseEditDialog();
                  }}
                  autoFocus
                />
                <ModalActions>
                  <CancelButton
                    type="button"
                    $dark={darkMode}
                    onClick={handleCloseEditDialog}
                  >
                    İptal
                  </CancelButton>
                  <SaveButton type="button" onClick={handleSaveEdit}>
                    Kaydet
                  </SaveButton>
                </ModalActions>
              </ModalBox>
            </ModalOverlay>
          )}
        </AppCard>
      </PageWrapper>
    </>
  );
}

