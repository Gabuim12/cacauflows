
import React, { useState, useEffect, useRef } from 'react';
import { 
  Palette, Download, ExternalLink, Type, 
  Box, Layers, Image as ImageIcon, Plus, Trash2, Edit3, Save, X, Upload, Link as LinkIcon, Check, AlertTriangle
} from 'lucide-react';

interface BrandColor {
    name: string;
    hex: string;
    desc: string;
}

interface BrandFont {
    family: string;
    usage: string;
    description: string;
}

export const BrandHub: React.FC = () => {
    const [copied, setCopied] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [storageError, setStorageError] = useState<string | null>(null);
    
    const [colors, setColors] = useState<BrandColor[]>(() => {
        const saved = localStorage.getItem('cacauflow_brand_colors');
        return saved ? JSON.parse(saved) : [
            { name: 'Cacau 900', hex: '#1F0B04', desc: 'Marrom Chocolate Profundo' },
            { name: 'Amber 500', hex: '#D97706', desc: 'Ouro Cacau Flow' },
            { name: 'Stone 50', hex: '#FDFCFB', desc: 'Off-White / Creme' },
        ];
    });
    const [fonts, setFonts] = useState<BrandFont[]>(() => {
        const saved = localStorage.getItem('cacauflow_brand_fonts');
        return saved ? JSON.parse(saved) : [
            { family: 'Plus Jakarta Sans', usage: 'Headers', description: 'Extra Bold tracking -0.05em' },
            { family: 'Inter Sans', usage: 'Body', description: 'Medium / Regular' }
        ];
    });
    const [packagingDrive, setPackagingDrive] = useState(localStorage.getItem('cacauflow_packaging_drive') || '');
    
    const [logoCacau, setLogoCacau] = useState<string | null>(localStorage.getItem('cacauflow_logo_cacau'));
    const [logoDonaJura, setLogoDonaJura] = useState<string | null>(localStorage.getItem('cacauflow_logo_donajura'));

    const fileInputCacau = useRef<HTMLInputElement>(null);
    const fileInputDonaJura = useRef<HTMLInputElement>(null);

    const triggerSavingFeedback = () => {
        setIsSaving(true);
        setTimeout(() => setIsSaving(false), 1000);
    };

    const safeSave = React.useCallback((key: string, value: string) => {
        try {
            localStorage.setItem(key, value);
            setStorageError(null);
            triggerSavingFeedback();
        } catch (e) {
            console.error("Erro de armazenamento:", e);
            setStorageError("Limite de memória do navegador atingido. Remova algumas imagens.");
        }
    }, []);

    useEffect(() => {
        if (colors.length > 0) {
            const saved = localStorage.getItem('cacauflow_brand_colors');
            if (JSON.stringify(colors) !== saved) {
                const timer = setTimeout(() => {
                    safeSave('cacauflow_brand_colors', JSON.stringify(colors));
                }, 0);
                return () => clearTimeout(timer);
            }
        }
    }, [colors, safeSave]);

    useEffect(() => {
        if (fonts.length > 0) {
            const saved = localStorage.getItem('cacauflow_brand_fonts');
            if (JSON.stringify(fonts) !== saved) {
                const timer = setTimeout(() => {
                    safeSave('cacauflow_brand_fonts', JSON.stringify(fonts));
                }, 0);
                return () => clearTimeout(timer);
            }
        }
    }, [fonts, safeSave]);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'cacau' | 'donajura') => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 1024 * 1024) {
            alert("Imagem muito grande! Máximo 1MB.");
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            const base64 = reader.result as string;
            if (target === 'cacau') {
                setLogoCacau(base64);
                safeSave('cacauflow_logo_cacau', base64);
            } else {
                setLogoDonaJura(base64);
                safeSave('cacauflow_logo_donajura', base64);
            }
        };
        reader.readAsDataURL(file);
    };

    const deleteLogo = (target: 'cacau' | 'donajura') => {
        if (target === 'cacau') {
            setLogoCacau(null);
            localStorage.removeItem('cacauflow_logo_cacau');
        } else {
            setLogoDonaJura(null);
            localStorage.removeItem('cacauflow_logo_donajura');
        }
        triggerSavingFeedback();
    };

    const copyToClipboard = (hex: string) => {
        navigator.clipboard.writeText(hex);
        setCopied(hex);
        setTimeout(() => setCopied(null), 2000);
    };

    const addColor = () => {
        const newColor = { name: 'Nova Cor', hex: '#D97706', desc: 'Descrição' };
        setColors([...colors, newColor]);
    };

    const removeColor = (idx: number) => {
        setColors(colors.filter((_, i) => i !== idx));
    };

    const updateColor = (idx: number, field: keyof BrandColor, val: string) => {
        let finalVal = val;
        if (field === 'hex') {
            // Garantir que comece com #
            if (val.length > 0 && !val.startsWith('#')) {
                finalVal = '#' + val;
            }
            // Validar se é um HEX válido (regex básica)
            const isValidHex = /^#([A-Fa-f0-9]{3}){1,2}$/.test(finalVal);
            if (val.length >= 4 && !isValidHex) {
                // Não bloqueia a digitação mas evita quebras futuras se necessário
            }
        }
        const newColors = [...colors];
        newColors[idx] = { ...newColors[idx], [field]: finalVal };
        setColors(newColors);
    };

    const addFont = () => {
        const newFont = { family: 'Plus Jakarta Sans', usage: 'Uso', description: 'Specs' };
        setFonts([...fonts, newFont]);
    };

    const removeFont = (idx: number) => {
        setFonts(fonts.filter((_, i) => i !== idx));
    };

    const updateFont = (idx: number, field: keyof BrandFont, val: string) => {
        const newFonts = [...fonts];
        newFonts[idx] = { ...newFonts[idx], [field]: val };
        setFonts(newFonts);
    };

    const socialNetworks = [
        { 
            logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/2021_Facebook_icon.svg/1024px-2021_Facebook_icon.svg.png', 
            label: 'Facebook', 
            url: 'https://facebook.com/cacaufoods' 
        },
        { 
            logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Instagram_logo_2016.svg/2048px-Instagram_logo_2016.svg.png', 
            label: 'Instagram', 
            url: 'https://instagram.com/cacaufoods' 
        },
        { 
            logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/09/YouTube_full-color_icon_%282017%29.svg/1024px-YouTube_full-color_icon_%282017%29.svg.png', 
            label: 'YouTube', 
            url: 'https://youtube.com/cacaufoods' 
        },
    ];

    return (
        <div className="pt-24 pb-48 max-w-7xl mx-auto px-6 space-y-20 animate-in fade-in duration-700">
            {storageError && (
                <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[110] bg-rose-500 text-white px-8 py-4 rounded-3xl shadow-2xl flex items-center gap-4 animate-bounce">
                    <AlertTriangle size={24} />
                    <span className="text-xs font-black uppercase tracking-widest">{storageError}</span>
                    <button onClick={() => setStorageError(null)} className="ml-4 hover:scale-110"><X size={20} /></button>
                </div>
            )}

            <header className="relative flex flex-col items-center text-center space-y-6">
                <div className="absolute top-0 right-0 flex items-center gap-4">
                    {isSaving && (
                        <div className="flex items-center gap-2 text-emerald-500 animate-in fade-in slide-in-from-right-2">
                            <Check size={16} strokeWidth={3} />
                            <span className="text-[10px] font-black uppercase tracking-widest">Sincronizado</span>
                        </div>
                    )}
                    <button 
                        onClick={() => setIsEditing(!isEditing)} 
                        className={`flex items-center gap-2 px-6 py-3 rounded-2xl border transition-all font-black text-[10px] uppercase tracking-widest ${isEditing ? 'bg-amber-500 text-cacau-900 border-amber-400 shadow-xl' : 'bg-white text-cacau-900 border-stone-200 shadow-soft hover:border-amber-500'}`}
                    >
                        {isEditing ? <><Save size={16} /> Finalizar Edição</> : <><Edit3 size={16} /> Editar Identidade</>}
                    </button>
                </div>

                <div className="inline-flex items-center gap-3 bg-amber-500/5 text-amber-600 px-6 py-2 rounded-full border border-amber-500/10">
                    <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                    <span className="text-[10px] font-black uppercase tracking-[0.4em]">Assets Cacau Foods & Dona Jura</span>
                </div>
                <h1 className="text-6xl font-black text-cacau-900 tracking-tighter">
                    Manual de <span className="text-amber-600 italic">Marca</span>
                </h1>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Cores */}
                <div className="lg:col-span-8 premium-card p-12 shadow-card space-y-8">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <Palette className="text-amber-500" size={28} />
                            <h2 className="text-2xl font-black text-cacau-900">Paleta Cromática</h2>
                        </div>
                        {isEditing && (
                            <button onClick={addColor} className="p-3 bg-stone-100 rounded-xl hover:bg-amber-500 transition-colors">
                                <Plus size={20} />
                            </button>
                        )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {colors.map((color, i) => (
                            <div key={i} className="group p-6 rounded-[2.5rem] border border-stone-100 hover:bg-stone-50 transition-all flex flex-col items-center gap-4 relative">
                                {isEditing && (
                                    <button onClick={() => removeColor(i)} className="absolute top-4 right-4 text-stone-300 hover:text-rose-500">
                                        <Trash2 size={16} />
                                    </button>
                                )}
                                <div 
                                    className="w-20 h-20 rounded-3xl shadow-xl border border-black/5 overflow-hidden relative transition-colors duration-500" 
                                    style={{ backgroundColor: color.hex }}
                                >
                                    {isEditing && (
                                        <input 
                                            type="color" 
                                            value={color.hex} 
                                            onChange={(e) => updateColor(i, 'hex', e.target.value)} 
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                                        />
                                    )}
                                </div>
                                <div className="text-center w-full space-y-2">
                                    {isEditing ? (
                                        <>
                                            <input 
                                                value={color.name} 
                                                onChange={(e) => updateColor(i, 'name', e.target.value)} 
                                                className="w-full text-center text-[10px] font-black bg-white border border-stone-200 rounded-lg p-2 uppercase outline-none focus:border-amber-500" 
                                            />
                                            <input 
                                                value={color.hex} 
                                                onChange={(e) => updateColor(i, 'hex', e.target.value)} 
                                                className="w-full text-center text-[10px] font-mono font-bold bg-white border border-stone-200 rounded-lg p-2 text-amber-600 outline-none focus:border-amber-500" 
                                            />
                                        </>
                                    ) : (
                                        <>
                                            <h4 className="font-black text-cacau-900 text-sm">{color.name}</h4>
                                            <button 
                                                onClick={() => copyToClipboard(color.hex)} 
                                                className="text-[10px] font-black text-amber-600 mt-1 uppercase block w-full hover:scale-105 transition-transform"
                                            >
                                                {copied === color.hex ? 'Copiado!' : color.hex}
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Tipografia */}
                <div className="lg:col-span-4 premium-card p-12 shadow-card bg-cacau-900 text-white space-y-8">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <Type className="text-amber-500" size={28} /> 
                            <h2 className="text-xl font-black">Tipografia</h2>
                        </div>
                        {isEditing && (
                            <button onClick={addFont} className="p-3 bg-white/10 rounded-xl">
                                <Plus size={20} />
                            </button>
                        )}
                    </div>
                    <div className="space-y-10">
                        {fonts.map((f, i) => (
                            <div key={i} className="relative group border-b border-white/10 pb-8 last:border-0">
                                {isEditing && (
                                    <button onClick={() => removeFont(i)} className="absolute top-0 right-0 text-white/20 hover:text-rose-400">
                                        <X size={16} />
                                    </button>
                                )}
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest">{f.usage}</span>
                                    {!isEditing && (
                                        <a 
                                            href={`https://fonts.google.com/?query=${encodeURIComponent(f.family)}`} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="bg-white/10 hover:bg-amber-500 hover:text-cacau-900 px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center gap-2 transition-all border border-white/10 shadow-sm"
                                        >
                                            <Download size={12} /> Google Fonts
                                        </a>
                                    )}
                                </div>
                                {isEditing ? (
                                    <div className="space-y-2 mt-2">
                                        <input 
                                            value={f.family} 
                                            onChange={(e) => updateFont(i, 'family', e.target.value)} 
                                            className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-xs" 
                                        />
                                        <input 
                                            value={f.usage} 
                                            onChange={(e) => updateFont(i, 'usage', e.target.value)} 
                                            className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-[10px]" 
                                        />
                                    </div>
                                ) : (
                                    <h3 className="text-2xl font-black tracking-tighter" style={{ fontFamily: f.family }}>{f.family}</h3>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Ativos da Marca */}
                <div className="lg:col-span-12 premium-card p-12 shadow-card">
                    <div className="flex items-center gap-4 mb-12">
                        <Layers className="text-amber-500" size={28} />
                        <h2 className="text-2xl font-black text-cacau-900">Ativos da Marca</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
                        
                        {/* Logo Cacau Foods */}
                        <div className="bg-stone-50 p-8 rounded-[3rem] border border-stone-100 flex flex-col items-center text-center gap-6 group h-full transition-all hover:bg-stone-100/50">
                            <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center shadow-soft overflow-hidden border border-stone-100">
                                {logoCacau ? (
                                    <img src={logoCacau} className="w-full h-full object-contain p-2" alt="Logo Cacau" />
                                ) : (
                                    <ImageIcon className="text-stone-200" size={32} />
                                )}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-black text-sm uppercase tracking-widest text-cacau-900">Logo Cacau Foods</h4>
                                <p className="text-[10px] text-stone-400 font-bold uppercase mt-1">Máx 1MB</p>
                            </div>
                            <div className="grid grid-cols-1 gap-2 w-full mt-auto">
                                <button 
                                    onClick={() => fileInputCacau.current?.click()}
                                    className="w-full bg-cacau-900 text-amber-500 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-black transition-all"
                                >
                                    <Upload size={14} /> Upload Logo
                                </button>
                                {logoCacau && (
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => deleteLogo('cacau')}
                                            className="flex-1 bg-rose-50 text-rose-600 border border-rose-100 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-rose-100 transition-all"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                )}
                            </div>
                            <input type="file" ref={fileInputCacau} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'cacau')} />
                        </div>

                        {/* Logo Dona Jura */}
                        <div className="bg-stone-50 p-8 rounded-[3rem] border border-stone-100 flex flex-col items-center text-center gap-6 group h-full transition-all hover:bg-stone-100/50">
                            <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center shadow-soft overflow-hidden border border-stone-100">
                                {logoDonaJura ? (
                                    <img src={logoDonaJura} className="w-full h-full object-contain p-2" alt="Logo Dona Jura" />
                                ) : (
                                    <Box className="text-stone-200" size={32} />
                                )}
                            </div>
                            <div className="flex-1">
                                <h4 className="font-black text-sm uppercase tracking-widest text-cacau-900">Logo Dona Jura</h4>
                                <p className="text-[10px] text-stone-400 font-bold uppercase mt-1">Máx 1MB</p>
                            </div>
                            <div className="grid grid-cols-1 gap-2 w-full mt-auto">
                                <button 
                                    onClick={() => fileInputDonaJura.current?.click()}
                                    className="w-full bg-amber-500 text-cacau-900 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-amber-400 transition-all shadow-md"
                                >
                                    <Upload size={14} /> Upload Logo
                                </button>
                                {logoDonaJura && (
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => deleteLogo('donajura')}
                                            className="flex-1 bg-rose-50 text-rose-600 border border-rose-100 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-rose-100 transition-all"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                )}
                            </div>
                            <input type="file" ref={fileInputDonaJura} className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'donajura')} />
                        </div>

                        {/* Drive Embalagens */}
                        <div className="bg-cacau-900 p-8 rounded-[3rem] border border-white/5 flex flex-col items-center text-center gap-6 text-white chocolate-gloss h-full shadow-2xl">
                            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center shadow-2xl">
                                <LinkIcon className="text-amber-500" />
                            </div>
                            <div className="w-full flex-1">
                                <h4 className="font-black text-sm uppercase tracking-widest">Drive de Embalagens</h4>
                                <input 
                                    value={packagingDrive} 
                                    onChange={(e) => {
                                        setPackagingDrive(e.target.value);
                                        localStorage.setItem('cacauflow_packaging_drive', e.target.value);
                                        triggerSavingFeedback();
                                    }}
                                    placeholder="Link do Google Drive"
                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-[10px] mt-4 text-center outline-none focus:border-amber-500 text-amber-200"
                                />
                            </div>
                            {packagingDrive && (
                                <button 
                                    onClick={() => {
                                        const url = packagingDrive.startsWith('http') ? packagingDrive : `https://${packagingDrive}`;
                                        window.open(url, '_blank');
                                    }}
                                    className="w-full bg-white/10 hover:bg-white/20 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all mt-auto"
                                >
                                    <ExternalLink size={14} /> Acessar Arquivos
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Redes Sociais */}
                <div className="lg:col-span-12 py-10">
                    <div className="flex flex-col items-start gap-8">
                        <div className="flex items-center gap-4">
                            <div className="grid grid-cols-2 gap-0.5 transform rotate-45 shrink-0">
                                <div className="w-2 h-2 bg-amber-500 rounded-sm"></div>
                                <div className="w-2 h-2 bg-amber-500 rounded-sm"></div>
                                <div className="w-2 h-2 bg-amber-500 rounded-sm"></div>
                                <div className="w-2 h-2 bg-amber-500 rounded-sm"></div>
                            </div>
                            <h2 className="text-3xl font-bold text-cacau-900 tracking-tight">Redes Sociais Oficiais</h2>
                        </div>
                        
                        <div className="flex flex-wrap gap-8 items-center">
                            {socialNetworks.map((net, i) => (
                                <a 
                                    key={i} 
                                    href={net.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="w-20 h-20 rounded-full bg-white flex items-center justify-center transition-all hover:scale-110 hover:shadow-xl active:scale-95 shadow-md border border-stone-100 overflow-hidden group"
                                    title={net.label}
                                >
                                    <img 
                                        src={net.logoUrl} 
                                        alt={net.label} 
                                        className="w-12 h-12 object-contain transition-transform group-hover:scale-110"
                                    />
                                </a>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
