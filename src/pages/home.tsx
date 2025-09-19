import FileUploader from "@/components/fileuploader";
import { useState } from "react";

type RecordingType = "meeting" | "interview" | "lecture" | "podcast" | "other";

const questionsByType: Record<RecordingType, string[]> = {
    meeting: [
        "What were the main decisions made?",
        "Who were the key participants?",
        "What are the next action items?",
        "What were the main topics discussed?"
    ],
    interview: [
        "What is the candidate's background?",
        "What are their key strengths?",
        "What questions did they ask?",
        "What are the main concerns or red flags?"
    ],
    lecture: [
        "What are the main learning objectives?",
        "What key concepts were covered?",
        "What examples or case studies were mentioned?",
        "What homework or assignments were given?"
    ],
    podcast: [
        "What was the main topic of discussion?",
        "Who were the guests or participants?",
        "What were the key takeaways?",
        "What resources or links were mentioned?"
    ],
    other: [
        "What was the main purpose of this recording?",
        "What are the key points discussed?",
        "What decisions or conclusions were reached?",
        "What follow-up actions are needed?"
    ]
};

type MediaFile = {
    file: File;
    objectUrl: string;
    kind: "audio" | "video";
}

const Home = () => {
    const [transcript, setTranscript] = useState("");
    const [selectedType, setSelectedType] = useState<RecordingType>("meeting");
    const [selectedQuestions, setSelectedQuestions] = useState<string[]>([]);
    const [customQuestion, setCustomQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [isDragRejected, setIsDragRejected] = useState(false);
    const [selectedFile, setSelectedFile] = useState<MediaFile | null>(null);

    const toggleQuestion = (question: string) => {
        setSelectedQuestions(prev => 
            prev.includes(question) 
                ? prev.filter(q => q !== question)
                : [...prev, question]
        );
    };

    const addCustomQuestion = () => {
        if (customQuestion.trim() && !selectedQuestions.includes(customQuestion.trim())) {
            setSelectedQuestions(prev => [...prev, customQuestion.trim()]);
            setCustomQuestion("");
        }
    };

    const handleDragRejected = (rejected: boolean) => {
        setIsDragRejected(rejected);
    };
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-6">
            <div className="max-w-6xl mx-auto space-y-8">
                {/* File Upload Section */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <FileUploader onDragRejected={handleDragRejected} selectedFile={selectedFile} onChange={setSelectedFile} setTranscript={setTranscript} />
                </div>

                {/* Transcription Section */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-2xl font-bold text-gray-800">Transcription</h2>
                    </div>

                    {/* Transcription Field */}
                    <div className="relative">
                        <textarea
                            value={transcript}
                            readOnly
                            placeholder="Transcription will appear here after processing..."
                            className="w-full h-96 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-gray-700"
                        />
                        {transcript && (
                            <div className="absolute top-2 right-2 bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-medium">
                                Ready
                            </div>
                        )}
                    </div>
                </div>

                {/* Type Selection and Questions Section */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Left Column - Type Selection */}
                        <div>
                            <h3 className="text-xl font-semibold text-gray-800 mb-4">Recording Type</h3>
                            <select
                                value={selectedType}
                                onChange={(e) => setSelectedType(e.target.value as RecordingType)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="meeting">Meeting</option>
                                <option value="interview">Interview</option>
                                <option value="lecture">Lecture</option>
                                <option value="podcast">Podcast</option>
                                <option value="other">Other</option>
                            </select>

                            <h4 className="text-lg font-medium text-gray-800 mt-6 mb-3">Suggested Questions</h4>
                            <div className="space-y-2 max-h-64 overflow-y-auto">
                                {questionsByType[selectedType].map((question, index) => (
                                    <label key={index} className="flex items-start space-x-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selectedQuestions.includes(question)}
                                            onChange={() => toggleQuestion(question)}
                                            className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                        />
                                        <span className="text-sm text-gray-700">{question}</span>
                                    </label>
                                ))}
                            </div>

                            {/* Custom Question Input */}
                            <div className="mt-4">
                                <div className="flex space-x-2">
                                    <input
                                        type="text"
                                        value={customQuestion}
                                        onChange={(e) => setCustomQuestion(e.target.value)}
                                        placeholder="Add custom question..."
                                        className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        onKeyPress={(e) => e.key === 'Enter' && addCustomQuestion()}
                                    />
                                    <button
                                        onClick={addCustomQuestion}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                    >
                                        Add
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Right Column - Selected Questions */}
                        <div className="flex flex-col">
                            <h3 className="text-xl font-semibold text-gray-800 mb-4">Selected Questions</h3>
                            <div className="space-y-3 max-h-80 overflow-y-auto flex-grow">
                                {selectedQuestions.length === 0 ? (
                                    <p className="text-gray-500 italic">No questions selected</p>
                                ) : (
                                    selectedQuestions.map((question, index) => (
                                        <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                                            <span className="text-sm text-gray-700 flex-1">{question}</span>
                                            <button
                                                onClick={() => toggleQuestion(question)}
                                                className="ml-2 text-red-600 hover:text-red-800 text-sm font-medium"
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ))
                                )}
                            </div>
                            {selectedQuestions.length !== 0 && 
                                <button className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                                    Generate Answers
                                </button>
                            }
                        </div>
                    </div>
                </div>

                {/* Answer Field */}
                <div className="bg-white rounded-2xl shadow-lg p-6">
                    <h3 className="text-xl font-semibold text-gray-800 mb-4">Answer</h3>
                    <textarea
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        placeholder="Your answer will appear here based on the selected questions and transcription..."
                        className="w-full h-32 p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            </div>
        </div>
    );
};

export default Home;