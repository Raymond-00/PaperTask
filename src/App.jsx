import MarkdownEditor from './components/MarkdownEditor';
import TodoList from './components/TodoList';
import useLocalStorage from './hooks/useLocalStorage';
import { normalizeTasks } from './utils/tasks';

export default function App() {
  const [markdown, setMarkdown] = useLocalStorage(
    'mdtodo:markdown-draft',
    '# Hello\n\nWrite **markdown** here...'
  );
  const [tasks, setTasks] = useLocalStorage('mdtodo:tasks', [], normalizeTasks);

  return (
    <div className="page">
      <header className="page-head">
        <h1>Markdown &amp; To-Do Editor</h1>
        <p>Write markdown, manage tasks, export to PDF or Word.</p>
      </header>
      <div className="grid">
        <MarkdownEditor text={markdown} setText={setMarkdown} />
        <TodoList tasks={tasks} setTasks={setTasks} />
      </div>
    </div>
  );
}
