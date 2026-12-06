'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Loader2,
  Trophy,
  BookOpen,
  AlertCircle
} from 'lucide-react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'

interface Question {
  id: string
  type: 'MULTIPLE_CHOICE' | 'TRUE_FALSE' | 'FILL_IN_BLANK' | 'OPEN_ENDED'
  question: string
  options: string[] | null
  correctAnswer: string | null
  exampleAnswer: string | null
  points: number
  order: number
}

interface Quiz {
  id: string
  title: string
  description: string | null
  questions: Question[]
}

export default function QuizPage({ params }: { params: Promise<{ courseSlug: string; quizId: string }> }) {
  const router = useRouter()
  const resolvedParams = use(params)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<any>(null)

  // Fetch quiz data
  useEffect(() => {
    async function fetchQuiz() {
      try {
        const res = await fetch(`/api/academy/quiz/${resolvedParams.quizId}`)
        if (!res.ok) throw new Error('Quiz yüklenemedi')
        const data = await res.json()
        // Soru tipleri DB'de küçük harf (multiple_choice) saklanır; arayüz büyük harf bekler.
        data.questions = (data.questions ?? []).map((q: Question) => ({
          ...q,
          type: String(q.type).toUpperCase() as Question['type'],
        }))
        setQuiz(data)
      } catch (error) {
        console.error('Quiz yükleme hatası:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchQuiz()
  }, [resolvedParams.quizId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600 dark:text-blue-400" />
      </div>
    )
  }

  if (!quiz) {
    return (
      <Card>
        <CardContent className="pt-6 text-center py-12">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-muted-foreground">Quiz bulunamadı</p>
        </CardContent>
      </Card>
    )
  }

  const currentQuestion = quiz.questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100
  const isLastQuestion = currentQuestionIndex === quiz.questions.length - 1

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleAnswer = (questionId: string, value: string) => {
    setAnswers({ ...answers, [questionId]: value })
  }

  const handleSubmit = async () => {
    // Boş cevaplar için uyarı
    const unanswered = quiz.questions.filter(q => !answers[q.id]?.trim())
    if (unanswered.length > 0) {
      const confirm = window.confirm(
        `${unanswered.length} soru cevaplanmadı. Boş soruların puanı 0 olacak. Devam etmek istiyor musunuz?`
      )
      if (!confirm) return
    }

    setSubmitting(true)
    try {
      const res = await fetch(`/api/academy/quiz/${resolvedParams.quizId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers })
      })

      if (!res.ok) throw new Error('Quiz gönderilemedi')

      const data = await res.json()
      setResult(data)
    } catch (error) {
      console.error('Quiz gönderme hatası:', error)
      alert('Quiz gönderilirken bir hata oluştu')
    } finally {
      setSubmitting(false)
    }
  }

  // Sonuç ekranı
  if (result) {
    const percentage = Math.round((result.score / result.totalPoints) * 100)
    const isPassed = percentage >= 60

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Card className="overflow-hidden">
          <CardHeader className={`${isPassed ? 'bg-gradient-to-r from-green-50 dark:from-green-950/40 to-emerald-50' : 'bg-gradient-to-r from-amber-50 dark:from-amber-950/40 to-orange-50'} border-b`}>
            <div className="text-center">
              <Trophy className={`h-16 w-16 mx-auto mb-4 ${isPassed ? 'text-green-600' : 'text-amber-600'}`} />
              <CardTitle className="text-2xl mb-2">
                {isPassed ? 'Tebrikler! 🎉' : 'Quiz Tamamlandı'}
              </CardTitle>
              <CardDescription>
                {quiz.title} - Sonuçlarınız
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="pt-6">
            {/* Skor */}
            <div className="text-center mb-8">
              <div className="text-6xl font-bold text-blue-600 dark:text-blue-400 mb-2">
                %{percentage}
              </div>
              <div className="text-muted-foreground">
                {result.score.toFixed(1)} / {result.totalPoints} puan
              </div>
            </div>

            {/* Detaylı Sonuçlar */}
            <div className="space-y-4 mb-6">
              {result.results.map((r: any, index: number) => {
                const question = quiz.questions.find(q => q.id === r.questionId)
                if (!question) return null

                return (
                  <Card key={r.questionId} className="overflow-hidden">
                    <CardHeader className={`py-3 ${r.isCorrect || (r.aiScore && r.aiScore >= 70) ? 'bg-green-50 dark:bg-green-950/40' : 'bg-red-50 dark:bg-red-950/40'}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="font-semibold text-sm mb-1">
                            Soru {index + 1} - {question.type === 'MULTIPLE_CHOICE' ? 'Çoktan Seçmeli' : question.type === 'TRUE_FALSE' ? 'Doğru-Yanlış' : question.type === 'FILL_IN_BLANK' ? 'Boşluk Doldurma' : 'Açık Uçlu'}
                          </div>
                          <div className="text-sm text-muted-foreground">{question.question}</div>
                        </div>
                        <div className="ml-4">
                          {r.isCorrect || (r.aiScore && r.aiScore >= 70) ? (
                            <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <X className="h-5 w-5 text-red-600 dark:text-red-400" />
                          )}
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="pt-4 text-sm">
                      <div className="space-y-2">
                        <div>
                          <span className="font-semibold text-muted-foreground">Cevabınız: </span>
                          <span className={r.isCorrect ? 'text-green-700 dark:text-green-300' : 'text-red-700 dark:text-red-300'}>
                            {r.userAnswer}
                          </span>
                        </div>

                        {question.type !== 'OPEN_ENDED' && !r.isCorrect && (
                          <div>
                            <span className="font-semibold text-muted-foreground">Doğru Cevap: </span>
                            <span className="text-green-700 dark:text-green-300">{question.correctAnswer}</span>
                          </div>
                        )}

                        {question.type === 'OPEN_ENDED' && r.aiScore !== undefined && (
                          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/40 rounded-lg">
                            <div className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                              AI Değerlendirmesi: {r.aiScore.toFixed(0)}/100
                            </div>
                            {r.aiFeedback && (
                              <div className="text-sm text-blue-800 dark:text-blue-200 whitespace-pre-wrap">
                                {r.aiFeedback}
                              </div>
                            )}
                            {question.exampleAnswer && (
                              <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-800">
                                <div className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Örnek Cevap:</div>
                                <div className="text-sm text-blue-800 dark:text-blue-200">{question.exampleAnswer}</div>
                              </div>
                            )}
                          </div>
                        )}

                        <div className="text-xs text-muted-foreground">
                          Puan: {r.points.toFixed(1)} / {question.points}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Aksiyonlar */}
            <div className="flex gap-3 justify-center">
              <Button
                variant="outline"
                onClick={() => router.push('/dashboard/academy')}
              >
                Akademi'ye Dön
              </Button>
              <Button
                onClick={() => {
                  setResult(null)
                  setAnswers({})
                  setCurrentQuestionIndex(0)
                }}
              >
                Tekrar Çöz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Quiz Ekranı
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push('/dashboard/academy')}
          className="mb-4"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Akademi'ye Dön
        </Button>

        <h1 className="text-2xl font-bold mb-2">{quiz.title}</h1>
        {quiz.description && (
          <p className="text-muted-foreground text-sm">{quiz.description}</p>
        )}

        {/* İlerleme */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>Soru {currentQuestionIndex + 1} / {quiz.questions.length}</span>
            <span>%{Math.round(progress)} Tamamlandı</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Soru Kartı */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <Badge variant="secondary" className="mb-3">
                {currentQuestion.type === 'MULTIPLE_CHOICE' ? 'Çoktan Seçmeli' :
                 currentQuestion.type === 'TRUE_FALSE' ? 'Doğru-Yanlış' :
                 currentQuestion.type === 'FILL_IN_BLANK' ? 'Boşluk Doldurma' :
                 'Açık Uçlu'}
              </Badge>
              <CardTitle className="text-lg">{currentQuestion.question}</CardTitle>
            </div>
            <Badge className="ml-4">{currentQuestion.points} Puan</Badge>
          </div>
        </CardHeader>

        <CardContent>
          {/* Çoktan Seçmeli */}
          {currentQuestion.type === 'MULTIPLE_CHOICE' && currentQuestion.options && (
            <RadioGroup
              value={answers[currentQuestion.id] || ''}
              onValueChange={(value) => handleAnswer(currentQuestion.id, value)}
            >
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted cursor-pointer">
                    <RadioGroupItem value={String.fromCharCode(65 + index)} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      <span className="font-semibold mr-2">{String.fromCharCode(65 + index)})</span>
                      {option}
                    </Label>
                  </div>
                ))}
              </div>
            </RadioGroup>
          )}

          {/* Doğru-Yanlış */}
          {currentQuestion.type === 'TRUE_FALSE' && (
            <RadioGroup
              value={answers[currentQuestion.id] || ''}
              onValueChange={(value) => handleAnswer(currentQuestion.id, value)}
            >
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted cursor-pointer">
                  <RadioGroupItem value="Doğru" id="dogru" />
                  <Label htmlFor="dogru" className="flex-1 cursor-pointer">Doğru</Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted cursor-pointer">
                  <RadioGroupItem value="Yanlış" id="yanlis" />
                  <Label htmlFor="yanlis" className="flex-1 cursor-pointer">Yanlış</Label>
                </div>
              </div>
            </RadioGroup>
          )}

          {/* Boşluk Doldurma */}
          {currentQuestion.type === 'FILL_IN_BLANK' && (
            <div>
              <Input
                value={answers[currentQuestion.id] || ''}
                onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                placeholder="Cevabınızı yazın..."
                className="text-base"
              />
              <p className="text-sm text-muted-foreground mt-2">
                * Boşluğu dolduracak kelime veya cümleyi yazın
              </p>
            </div>
          )}

          {/* Açık Uçlu */}
          {currentQuestion.type === 'OPEN_ENDED' && (
            <div>
              <Textarea
                value={answers[currentQuestion.id] || ''}
                onChange={(e) => handleAnswer(currentQuestion.id, e.target.value)}
                placeholder="Cevabınızı detaylı olarak yazın..."
                className="min-h-[200px] text-base"
              />
              <p className="text-sm text-muted-foreground mt-2">
                * Bu soru yapay zeka tarafından değerlendirilecektir. Lütfen detaylı ve açıklayıcı olun.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigasyon */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handlePrev}
          disabled={currentQuestionIndex === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Önceki
        </Button>

        <div className="text-sm text-muted-foreground">
          {Object.keys(answers).length} / {quiz.questions.length} Soru Cevaplanmış
        </div>

        {isLastQuestion ? (
          <Button
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Gönderiliyor...
              </>
            ) : (
              <>
                <Check className="h-4 w-4 mr-2" />
                Quizi Bitir
              </>
            )}
          </Button>
        ) : (
          <Button onClick={handleNext}>
            Sonraki
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        )}
      </div>
    </div>
  )
}
