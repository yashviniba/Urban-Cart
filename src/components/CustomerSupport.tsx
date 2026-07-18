import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, HelpCircle, Mail, Phone, MapPin, Send, HelpCircle as FaqIcon, MessageSquare, Compass } from 'lucide-react';
import { ChatMessage } from '../types';

interface CustomerSupportProps {
  initialTab?: 'faq' | 'stylist' | 'contact';
}

export const CustomerSupport: React.FC<CustomerSupportProps> = ({ initialTab = 'faq' }) => {
  const { currentUser, addToast } = useApp();
  const [activeTab, setActiveTab] = useState<'faq' | 'stylist' | 'contact'>(initialTab);

  // Chatbot State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init',
      sender: 'ai',
      text: "Hello, darling! I am your AI Personal Stylist at Urban Cart. I know our catalog inside and out. Looking for a stunning outfit combination, a sizing suggestion, or have questions about returns? Tell me what you're thinking!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Contact Form State
  const [feedback, setFeedback] = useState({ name: currentUser?.name || '', email: currentUser?.email || '', subject: '', message: '' });

  // Sync initial tab
  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send message to Stylist Bot
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: 'msg-' + Math.random().toString(36).substr(2, 9),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    try {
      const res = await fetch('/api/stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ sender: m.sender, text: m.text }))
        })
      });

      if (res.ok) {
        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: 'msg-' + Math.random().toString(36).substr(2, 9),
          sender: 'ai',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, aiMsg]);
      } else {
        throw new Error();
      }
    } catch (e) {
      const errorMsg: ChatMessage = {
        id: 'msg-' + Math.random().toString(36).substr(2, 9),
        sender: 'ai',
        text: "I do apologize, I lost connection to the wardrobe mainframe. Sizing/style tip: You can never go wrong with a Linen Summer Dress and Chestnut Premium Leather Boots!",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  // Pre-configured styling prompt bubbles
  const quickPrompts = [
    "Suggest a complete Men's winter look.",
    "Recommend accessories for a Sage Linen Dress.",
    "What organic clothing do you have for infants?",
    "Tell me about your 30-day return policy."
  ];

  // Submit Feedback
  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.name || !feedback.email || !feedback.message) {
      addToast('Please complete all required fields.', 'error');
      return;
    }
    addToast('Your feedback has been received. Our team will contact you in 24 hours!', 'success');
    setFeedback({ name: currentUser?.name || '', email: currentUser?.email || '', subject: '', message: '' });
  };

  // FAQ collapsible database
  const faqs = [
    {
      q: "What is your return and exchange policy?",
      a: "We offer hassle-free, 30-day returns and exchanges for all unworn apparel with tags intact. You can initiate a return or exchange request directly on your Order Details page by navigating to My Profile > My Orders."
    },
    {
      q: "How long does standard shipping take?",
      a: "Standard shipping takes 3-5 business days across the country. Express delivery (1-2 days) is available at checkout. All orders above Rs. 999 qualify for free standard shipping!"
    },
    {
      q: "How do I choose the correct size?",
      a: "Every product page includes a detailed size guide grid with chest, waist, and age calculations. Additionally, you can launch our AI Personal Stylist chat for real-time tailored fit recommendations!"
    },
    {
      q: "Can I cancel or change an active order?",
      a: "Orders can be cancelled or altered as long as their status is 'Pending' or 'Processing'. Once they shift to 'Shipped', we are unable to intercept them, but you may request a refund upon receipt."
    },
    {
      q: "Are the infant collections safe for newborn skin?",
      a: "Yes! Our entire kids line (including the Organic Cotton Rompers) is constructed using 100% GOTS-certified organic cotton, colored with non-toxic herbal dyes, and features nickel-free snap buttons."
    }
  ];

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      
      {/* Title */}
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-neutral-900 tracking-tight uppercase">Support & Style Desk</h1>
        <p className="text-xs text-neutral-500 font-light mt-1">Get fashion advise, track shipments, or address orders issues.</p>
      </div>

      {/* Nav Tabs */}
      <div className="flex border-b border-neutral-200 mb-8 max-w-md mx-auto justify-center">
        <button
          onClick={() => setActiveTab('faq')}
          className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider text-center cursor-pointer ${activeTab === 'faq' ? 'text-neutral-950 border-b-2 border-neutral-900 font-bold' : 'text-neutral-400 hover:text-neutral-700'}`}
        >
          <div className="flex items-center justify-center gap-1.5">
            <HelpCircle className="h-3.5 w-3.5" />
            <span>FAQs</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('stylist')}
          className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider text-center cursor-pointer ${activeTab === 'stylist' ? 'text-amber-800 border-b-2 border-amber-800 font-bold' : 'text-neutral-400 hover:text-amber-700'}`}
        >
          <div className="flex items-center justify-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
            <span>AI Stylist Chat</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('contact')}
          className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider text-center cursor-pointer ${activeTab === 'contact' ? 'text-neutral-950 border-b-2 border-neutral-900 font-bold' : 'text-neutral-400 hover:text-neutral-700'}`}
        >
          <div className="flex items-center justify-center gap-1.5">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Contact Desk</span>
          </div>
        </button>
      </div>

      {/* Tabs Content */}
      <div className="bg-white border border-neutral-100 rounded-lg shadow-sm p-6 md:p-8 min-h-[480px]">
        
        {/* TAB 1: FAQs */}
        {activeTab === 'faq' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-base font-bold text-neutral-900 uppercase tracking-wide border-b border-neutral-100 pb-3 flex items-center gap-2">
              <FaqIcon className="h-4 w-4 text-neutral-400" />
              <span>Frequently Answered Questions</span>
            </h2>

            <div className="divide-y divide-neutral-100 border border-neutral-150 rounded-lg overflow-hidden">
              {faqs.map((f, idx) => (
                <div key={idx} className="bg-white">
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full text-left p-4 flex justify-between items-center hover:bg-neutral-50/50 cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-neutral-800">{f.q}</span>
                    <span className="text-neutral-400 text-lg font-mono">{openFaq === idx ? '−' : '+'}</span>
                  </button>
                  {openFaq === idx && (
                    <div className="px-4 pb-4 text-xs text-neutral-500 leading-relaxed font-light bg-neutral-50/50">
                      {f.a}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="bg-neutral-50 p-4 rounded-md border border-neutral-100 text-center mt-8">
              <p className="text-xs text-neutral-600">Still have unanswered inquiries or custom requests?</p>
              <button 
                onClick={() => setActiveTab('contact')}
                className="text-xs font-bold text-neutral-900 underline mt-1 cursor-pointer"
              >
                Send a Message to Support
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: AI STYLIST CHAT */}
        {activeTab === 'stylist' && (
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-6 h-[500px]">
            
            {/* Left instructions block */}
            <div className="md:w-1/3 bg-amber-50/40 border border-amber-100/60 p-5 rounded-lg flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-amber-900 font-bold text-xs uppercase tracking-wide">
                  <Sparkles className="h-4 w-4 text-amber-500 fill-amber-500" />
                  <span>Interactive Wardrobe Assist</span>
                </div>
                <p className="text-xs text-neutral-600 mt-2.5 leading-relaxed font-light">
                  Our Personal Stylist uses state-of-the-art Gemini AI integrated with our active store catalog database.
                </p>
                <p className="text-xs text-neutral-600 mt-2.5 leading-relaxed font-light">
                  Ask about matching colors, styling fits, sizing concerns, or winter/summer catalogs!
                </p>
              </div>

              {/* Bubbles triggers */}
              <div className="mt-4 space-y-2">
                <span className="text-[10px] uppercase font-mono text-neutral-400 font-bold tracking-wider block">Try Prompts</span>
                {quickPrompts.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendMessage(p)}
                    className="w-full text-left text-[10px] bg-white hover:bg-neutral-50 border border-neutral-200 p-2 rounded text-neutral-700 truncate cursor-pointer transition-colors block"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat conversation stage */}
            <div className="flex-1 border border-neutral-100 rounded-lg flex flex-col h-full overflow-hidden bg-neutral-50">
              
              {/* Messages viewport */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3">
                {messages.map(m => (
                  <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-xs md:max-w-md p-3 rounded-lg shadow-xs text-xs leading-relaxed ${
                      m.sender === 'user' 
                        ? 'bg-neutral-900 text-white rounded-tr-none' 
                        : 'bg-white text-neutral-800 border border-neutral-200/60 rounded-tl-none'
                    }`}>
                      <p className="whitespace-pre-line">{m.text}</p>
                      <span className="text-[8px] opacity-60 mt-1 block text-right font-mono">{m.timestamp}</span>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-neutral-200/60 p-3.5 rounded-lg rounded-tl-none text-xs text-neutral-400 font-light flex items-center gap-1">
                      <span className="h-1.5 w-1.5 bg-neutral-400 rounded-full animate-bounce"></span>
                      <span className="h-1.5 w-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="h-1.5 w-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input form */}
              <form 
                onSubmit={(e) => { e.preventDefault(); handleSendMessage(inputMessage); }}
                className="p-3 border-t border-neutral-100 bg-white flex gap-2"
              >
                <input
                  type="text"
                  placeholder="Ask the Personal Stylist..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  className="flex-1 bg-neutral-50 border border-neutral-250 text-neutral-800 text-xs px-3 py-2.5 rounded-md focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
                <button
                  type="submit"
                  className="bg-neutral-950 hover:bg-neutral-800 text-white p-2.5 rounded-md cursor-pointer transition-colors"
                  title="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

            </div>

          </div>
        )}

        {/* TAB 3: CONTACT FORM */}
        {activeTab === 'contact' && (
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Info panel */}
            <div className="md:col-span-1 space-y-6">
              <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide">Urban Support HQ</h3>
              <p className="text-xs text-neutral-500 font-light leading-relaxed">
                Our support team is available Monday through Friday, 9:00 AM to 6:00 PM EST. Sizing inquiries, ordering assistance, or corporate partnerships.
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-neutral-400 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-neutral-800">Email Support</h4>
                    <p className="text-xs text-neutral-500 font-light mt-0.5">support@urbancart.com</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-neutral-400 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-neutral-800">Phone Desk</h4>
                    <p className="text-xs text-neutral-500 font-light mt-0.5">+1 (800) 555-CART</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-neutral-400 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-bold text-neutral-800">Flagship Boutique</h4>
                    <p className="text-xs text-neutral-500 font-light mt-0.5">45 Fifth Avenue, New York, NY</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form panel */}
            <form onSubmit={handleSubmitFeedback} className="md:col-span-2 space-y-4">
              <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wide">Send Us A Message</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-500 tracking-wider mb-1 font-semibold">Name *</label>
                  <input
                    type="text"
                    required
                    value={feedback.name}
                    onChange={(e) => setFeedback({ ...feedback, name: e.target.value })}
                    className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2.5 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-neutral-500 tracking-wider mb-1 font-semibold">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={feedback.email}
                    onChange={(e) => setFeedback({ ...feedback, email: e.target.value })}
                    className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2.5 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 tracking-wider mb-1 font-semibold">Subject</label>
                <input
                  type="text"
                  value={feedback.subject}
                  onChange={(e) => setFeedback({ ...feedback, subject: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2.5 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-neutral-500 tracking-wider mb-1 font-semibold">Your Message *</label>
                <textarea
                  rows={4}
                  required
                  value={feedback.message}
                  onChange={(e) => setFeedback({ ...feedback, message: e.target.value })}
                  className="w-full bg-neutral-50 border border-neutral-300 text-neutral-800 text-xs px-3 py-2.5 rounded focus:outline-none focus:ring-1 focus:ring-neutral-900"
                ></textarea>
              </div>

              <button
                type="submit"
                className="bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold uppercase tracking-wider px-6 py-3 rounded-md transition-colors cursor-pointer"
              >
                Submit Form
              </button>
            </form>

          </div>
        )}

      </div>

    </div>
  );
};
