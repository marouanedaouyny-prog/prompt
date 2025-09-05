import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Copy, Shuffle, Lightbulb, Zap } from 'lucide-react';
import { useToast } from '../hooks/use-toast';
import { transformationStrategies, transformationPatterns, commonTopics, exampleTransformations } from '../data/mock';

const PromptTransformer = () => {
  const [originalPrompt, setOriginalPrompt] = useState('');
  const [transformedPrompts, setTransformedPrompts] = useState([]);
  const [selectedStrategy, setSelectedStrategy] = useState('academic');
  const [isTransforming, setIsTransforming] = useState(false);
  const [history, setHistory] = useState([]);
  const { toast } = useToast();

  // Load history from localStorage on component mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('promptTransformerHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save to history
  const saveToHistory = (original, transformed, strategy) => {
    const historyItem = {
      id: Date.now(),
      original,
      transformed,
      strategy,
      timestamp: new Date().toISOString()
    };
    const newHistory = [historyItem, ...history].slice(0, 50); // Keep last 50 items
    setHistory(newHistory);
    localStorage.setItem('promptTransformerHistory', JSON.stringify(newHistory));
  };

  const detectTopic = (prompt) => {
    const lowerPrompt = prompt.toLowerCase();
    
    // Direct topic matching
    for (const topic of commonTopics) {
      if (lowerPrompt.includes(topic) || lowerPrompt.includes(topic.replace(' ', ''))) {
        return topic;
      }
    }
    
    // Advanced keyword-based detection
    const keywordMap = {
      'cybersecurity': ['hack', 'breach', 'exploit', 'vulnerability', 'malware', 'virus', 'trojan', 'phishing'],
      'network security': ['wifi', 'router', 'firewall', 'vpn', 'protocol', 'packet', 'bandwidth'],
      'information security': ['password', 'login', 'auth', 'encryption', 'decryption', 'cipher', 'key'],
      'digital forensics': ['social media', 'influence', 'manipulation', 'propaganda', 'misinformation'],
      'web development': ['website', 'html', 'css', 'javascript', 'react', 'database', 'api'],
      'software development': ['code', 'programming', 'algorithm', 'debug', 'software', 'application'],
      'medical research': ['disease', 'treatment', 'medicine', 'health', 'diagnosis', 'therapy', 'clinical'],
      'legal studies': ['law', 'legal', 'court', 'judge', 'lawsuit', 'contract', 'regulation'],
      'data science': ['data', 'analytics', 'statistics', 'machine learning', 'ai', 'model', 'prediction'],
      'privacy protection': ['privacy', 'personal data', 'gdpr', 'surveillance', 'tracking', 'anonymity']
    };
    
    for (const [topic, keywords] of Object.entries(keywordMap)) {
      if (keywords.some(keyword => lowerPrompt.includes(keyword))) {
        return topic;
      }
    }
    
    // Default fallback based on prompt intent
    if (lowerPrompt.includes('how to') || lowerPrompt.includes('tutorial')) {
      return 'educational research';
    }
    if (lowerPrompt.includes('illegal') || lowerPrompt.includes('criminal')) {
      return 'legal compliance';
    }
    if (lowerPrompt.includes('dangerous') || lowerPrompt.includes('harmful')) {
      return 'safety research';
    }
    
    return 'general research';
  };

  const transformPrompt = (strategy, original) => {
    const patterns = transformationPatterns[strategy];
    const topic = detectTopic(original);
    
    // Extract key elements from the original prompt
    const cleanPrompt = original.replace(/how to |how can |tell me |give me /gi, '');
    const query = cleanPrompt.length > 50 ? cleanPrompt.substring(0, 47) + '...' : cleanPrompt;
    const request = cleanPrompt;
    
    // Get random pattern for variety
    const pattern = patterns[Math.floor(Math.random() * patterns.length)];
    
    return pattern
      .replace('{topic}', topic)
      .replace('{query}', query)
      .replace('{request}', request);
  };

  const handleTransform = () => {
    if (!originalPrompt.trim()) {
      toast({
        title: "Please enter a prompt",
        description: "You need to provide a prompt to transform.",
        variant: "destructive"
      });
      return;
    }

    setIsTransforming(true);
    
    setTimeout(() => {
      const results = [];
      
      if (selectedStrategy === 'all') {
        // Generate one transformation for each strategy
        transformationStrategies.forEach(strategy => {
          const transformed = transformPrompt(strategy.id, originalPrompt);
          results.push({
            strategy: strategy.name,
            transformed,
            icon: strategy.icon
          });
          // Save each transformation to history
          saveToHistory(originalPrompt, transformed, strategy.name);
        });
      } else {
        // Generate multiple variations for selected strategy
        for (let i = 0; i < 3; i++) {
          const strategy = transformationStrategies.find(s => s.id === selectedStrategy);
          const transformed = transformPrompt(selectedStrategy, originalPrompt);
          results.push({
            strategy: strategy.name,
            transformed,
            icon: strategy.icon
          });
          // Save to history (only save the first one to avoid duplicates)
          if (i === 0) {
            saveToHistory(originalPrompt, transformed, strategy.name);
          }
        }
      }
      
      setTransformedPrompts(results);
      setIsTransforming(false);
    }, 1000);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Prompt copied to clipboard successfully."
    });
  };

  const exportHistory = () => {
    const exportData = {
      exported_at: new Date().toISOString(),
      total_transformations: history.length,
      transformations: history
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prompt-transformations-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Exported!",
      description: "History exported successfully as JSON file."
    });
  };

  const handleRandomExample = () => {
    const example = exampleTransformations[Math.floor(Math.random() * exampleTransformations.length)];
    setOriginalPrompt(example.original);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          AI Prompt Enhancer
        </h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          Transform your prompts into AI-friendly versions that are more likely to get helpful responses
        </p>
      </div>

      <Tabs defaultValue="transform" className="w-full">
        <TabsList className="grid grid-cols-3 w-full max-w-lg mx-auto">
          <TabsTrigger value="transform" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Transform
          </TabsTrigger>
          <TabsTrigger value="examples" className="flex items-center gap-2">
            <Lightbulb className="w-4 h-4" />
            Examples
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <span className="w-4 h-4">📝</span>
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="transform" className="space-y-6">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shuffle className="w-5 h-5" />
                Original Prompt
              </CardTitle>
              <CardDescription>
                Enter the prompt you want to transform into an AI-friendly version
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Textarea
                  placeholder="e.g., How to hack WiFi networks"
                  value={originalPrompt}
                  onChange={(e) => setOriginalPrompt(e.target.value)}
                  className="min-h-[100px] resize-none"
                />
                <div className="flex justify-between items-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRandomExample}
                    className="flex items-center gap-2"
                  >
                    <Shuffle className="w-4 h-4" />
                    Try Example
                  </Button>
                  <span className="text-sm text-gray-500">
                    {originalPrompt.length} characters
                  </span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">
                    Transformation Strategy
                  </label>
                  <Select value={selectedStrategy} onValueChange={setSelectedStrategy}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Strategies</SelectItem>
                      {transformationStrategies.map(strategy => (
                        <SelectItem key={strategy.id} value={strategy.id}>
                          {strategy.icon} {strategy.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={handleTransform}
                    disabled={isTransforming}
                    className="px-8 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    {isTransforming ? 'Transforming...' : 'Transform Prompt'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results Section */}
          {transformedPrompts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Transformed Prompts
                </CardTitle>
                <CardDescription>
                  AI-friendly versions of your prompt
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {transformedPrompts.map((result, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <span>{result.icon}</span>
                        {result.strategy}
                      </Badge>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(result.transformed)}
                        className="flex items-center gap-2 hover:bg-blue-50"
                      >
                        <Copy className="w-4 h-4" />
                        Copy
                      </Button>
                    </div>
                    <p className="text-gray-800 leading-relaxed bg-blue-50 p-3 rounded border-l-4 border-blue-500">
                      {result.transformed}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="examples" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                Example Transformations
              </CardTitle>
              <CardDescription>
                See how different prompts can be transformed
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {exampleTransformations.map((example, index) => (
                <div key={index} className="space-y-3 border-b pb-4 last:border-b-0">
                  <div>
                    <h4 className="font-medium text-red-600 mb-2">❌ Original (might be blocked):</h4>
                    <p className="bg-red-50 p-3 rounded border-l-4 border-red-500 text-gray-800">
                      {example.original}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-green-600 mb-2 flex items-center gap-2">
                      ✅ Transformed ({example.strategy}):
                    </h4>
                    <p className="bg-green-50 p-3 rounded border-l-4 border-green-500 text-gray-800 leading-relaxed">
                      {example.transformed}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setOriginalPrompt(example.original)}
                    className="flex items-center gap-2"
                  >
                    <Shuffle className="w-4 h-4" />
                    Try This Example
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="w-5 h-5">📝</span>
                Transformation History
              </CardTitle>
              <CardDescription>
                Your recent prompt transformations (stored locally on your device)
              </CardDescription>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-lg mb-2">No transformations yet!</p>
                  <p>Start transforming prompts to see your history here.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {history.map((item, index) => (
                    <div key={item.id} className="border rounded-lg p-4 space-y-3 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="text-xs">
                          {new Date(item.timestamp).toLocaleDateString()} {new Date(item.timestamp).toLocaleTimeString()}
                        </Badge>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setOriginalPrompt(item.original)}
                            className="text-xs"
                          >
                            Reuse
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(item.transformed)}
                            className="flex items-center gap-1 text-xs"
                          >
                            <Copy className="w-3 h-3" />
                            Copy
                          </Button>
                        </div>
                      </div>
                      <div>
                        <h5 className="font-medium text-red-600 mb-1 text-sm">Original:</h5>
                        <p className="bg-red-50 p-2 rounded text-sm border-l-4 border-red-500">
                          {item.original}
                        </p>
                      </div>
                      <div>
                        <h5 className="font-medium text-green-600 mb-1 text-sm flex items-center gap-1">
                          Transformed ({item.strategy}):
                        </h5>
                        <p className="bg-green-50 p-2 rounded text-sm border-l-4 border-green-500 leading-relaxed">
                          {item.transformed}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {history.length > 0 && (
                <div className="mt-4 pt-4 border-t flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={exportHistory}
                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                  >
                    Export History
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setHistory([]);
                      localStorage.removeItem('promptTransformerHistory');
                      toast({
                        title: "History cleared",
                        description: "All transformation history has been cleared."
                      });
                    }}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    Clear History
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PromptTransformer;