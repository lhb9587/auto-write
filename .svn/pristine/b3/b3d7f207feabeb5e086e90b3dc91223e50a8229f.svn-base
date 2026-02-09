import React from 'react';
import { Check, Database, Globe, Search as SearchIcon, FileText } from 'lucide-react';
import { useCaseStore, AVAILABLE_SEARCH_TASKS } from '../store/useCaseStore';
import { Button } from './ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card';
import { cn } from './ui/Button';

export const SearchConfigCard = () => {
  const { configuredSearchTasks, setConfiguredSearchTasks, startSearch } = useCaseStore();

  const toggleTask = (taskId: string) => {
    if (configuredSearchTasks.includes(taskId)) {
      setConfiguredSearchTasks(configuredSearchTasks.filter(id => id !== taskId));
    } else {
      setConfiguredSearchTasks([...configuredSearchTasks, taskId]);
    }
  };

  const getTaskIcon = (source: string) => {
    if (source.includes('企查查')) return <Database className="w-4 h-4" />;
    if (source.includes('商标公开数据') || source.includes('最新知产数据')) return <FileText className="w-4 h-4" />;
    if (source.includes('百度')) return <SearchIcon className="w-4 h-4" />;
    if (source.includes('商标局') || source.includes('商评委')) return <Globe className="w-4 h-4" />;
    return <Database className="w-4 h-4" />;
  };

  return (
    <Card className="shadow-sm border-slate-200 w-full max-w-4xl mx-auto">
      <CardHeader className="pb-4 border-b border-slate-100">
        <CardTitle className="text-base font-bold text-slate-900">检索任务配置</CardTitle>
        <p className="text-xs text-slate-500 mt-1">请选择需要执行的检索任务，系统将按顺序执行</p>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="space-y-3 mb-6">
          {AVAILABLE_SEARCH_TASKS.map((task) => {
            const isSelected = configuredSearchTasks.includes(task.id);
            return (
              <div
                key={task.id}
                onClick={() => toggleTask(task.id)}
                className={cn(
                  "p-4 rounded-lg border cursor-pointer transition-all hover:shadow-sm",
                  isSelected
                    ? "bg-blue-50 border-blue-200"
                    : "bg-white border-slate-200 hover:border-slate-300"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all",
                    isSelected
                      ? "bg-blue-600 border-blue-600"
                      : "bg-white border-slate-300"
                  )}>
                    {isSelected && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="text-blue-600">
                        {getTaskIcon(task.source)}
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900">{task.name}</h4>
                    </div>
                    <p className="text-xs text-slate-500 mb-2">{task.description}</p>
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <span>数据源:</span>
                      <span className="font-medium text-slate-600">{task.source}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div className="text-xs text-slate-500">
            已选择 <span className="font-semibold text-slate-900">{configuredSearchTasks.length}</span> 个检索任务
          </div>
          <Button
            onClick={startSearch}
            disabled={configuredSearchTasks.length === 0}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            开始执行检索
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
