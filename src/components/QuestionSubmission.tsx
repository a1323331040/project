import React, { useState } from 'react';
import { MessageSquare, Send, Loader2 } from 'lucide-react';
import type { UserQuestion } from '../types';
import { questionApi, ErrorHandler } from '../api';

interface QuestionSubmissionProps {
  onSubmit: (question: UserQuestion) => void;
}

export const QuestionSubmission: React.FC<QuestionSubmissionProps> = ({ onSubmit }) => {
  const [question, setQuestion] = useState('');
  const [category, setCategory] = useState<UserQuestion['category']>('other');
  const [priority, setPriority] = useState<UserQuestion['priority']>('medium');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      // 调用问题提交API
      const response = await questionApi.submitQuestion({
        question: question.trim(),
        category,
        priority
      });

      const userQuestion: UserQuestion = {
        id: response.data.id,
        roomId: 'general',
        roomName: '通用问题',
        question: question.trim(),
        category,
        priority,
        timestamp: new Date(),
        status: 'pending'
      };
      
      onSubmit(userQuestion);
      setQuestion('');
      setIsExpanded(false);
    } catch (error) {
      ErrorHandler.handle(error, '提交问题');
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryOptions = [
    { value: 'conversion', label: '转化相关' },
    { value: 'traffic', label: '流量相关' },
    { value: 'content', label: '内容相关' },
    { value: 'technical', label: '技术相关' },
    { value: 'other', label: '其他' }
  ];

  const priorityOptions = [
    { value: 'low', label: '低', color: 'text-green-600' },
    { value: 'medium', label: '中', color: 'text-orange-600' },
    { value: 'high', label: '高', color: 'text-red-600' }
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-900 flex items-center">
          <MessageSquare size={18} className="mr-2 text-blue-500" />
          快速提问
        </h3>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm text-blue-500 hover:text-blue-600 transition-colors"
        >
          {isExpanded ? '收起' : '展开'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
            rows={isExpanded ? 3 : 2}
            placeholder="请描述您的问题，AI会提供针对性建议..."
            required
          />
        </div>

        {isExpanded && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  问题类别
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as UserQuestion['category'])}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                >
                  {categoryOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  优先级
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as UserQuestion['priority'])}
                  className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                >
                  {priorityOptions.map(option => (
                    <option key={option.value} value={option.value} className={option.color}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={isSubmitting || !question.trim()}
          className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center justify-center space-x-1 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>提交中...</span>
            </>
          ) : (
            <>
              <Send size={14} />
              <span>提交问题</span>
            </>
          )}
        </button>
      </form>

      <div className="text-xs text-gray-500 mt-2">
        AI会根据您的问题生成专业建议和解决方案
      </div>
    </div>
  );
};