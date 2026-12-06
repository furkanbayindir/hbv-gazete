'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { JOURNALISM_INTERESTS, LearningStyleQuestion } from '@/types'

const LEARNING_STYLE_QUESTIONS: LearningStyleQuestion[] = [
  {
    id: 1,
    question: 'Yeni bir konuyu öğrenirken hangi yöntemi tercih edersiniz?',
    options: [
      { text: 'Grafik ve görseller ile', value: 'visual', score: 3 },
      { text: 'Podcast veya sesli içerik dinleyerek', value: 'auditory', score: 3 },
      { text: 'Pratik yaparak, deneyerek', value: 'kinesthetic', score: 3 },
    ],
  },
  {
    id: 2,
    question: 'Haber yazarken hangi yaklaşımı tercih edersiniz?',
    options: [
      { text: 'Önce teoriyi öğrenip sonra uygularım', value: 'theoretical', score: 3 },
      { text: 'Doğrudan yazmaya başlar, yaparak öğrenirim', value: 'practical', score: 3 },
    ],
  },
  {
    id: 3,
    question: 'Not tutma tarzınız nedir?',
    options: [
      { text: 'Renkli kalemler, şemalar, grafikler kullanırım', value: 'visual', score: 2 },
      { text: 'Dersi kaydeder, sonra dinlerim', value: 'auditory', score: 2 },
      { text: 'Ana başlıkları yazıp pratik örnekler veririm', value: 'kinesthetic', score: 2 },
    ],
  },
  {
    id: 4,
    question: 'Grup projelerinde hangi rolü üstlenirsiniz?',
    options: [
      { text: 'Araştırma ve planlama', value: 'theoretical', score: 2 },
      { text: 'Uygulama ve prodüksiyon', value: 'practical', score: 2 },
    ],
  },
  {
    id: 5,
    question: 'Bir konferans veya seminerde nasıl öğrenirsiniz?',
    options: [
      { text: 'Slaytlara ve görsellere odaklanırım', value: 'visual', score: 2 },
      { text: 'Konuşmacıyı dikkatle dinlerim', value: 'auditory', score: 2 },
      { text: 'Atölye çalışmalarına katılırım', value: 'kinesthetic', score: 2 },
    ],
  },
]

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)

  // Step 1: İlgi Alanları
  const [selectedInterests, setSelectedInterests] = useState<string[]>([])

  // Step 2: Hedefler
  const [goals, setGoals] = useState({
    internship: '',
    skills: '',
    timeline: '6',
  })

  // Step 3: Öğrenme Stili
  const [learningStyleAnswers, setLearningStyleAnswers] = useState<Record<number, string>>({})

  const handleInterestToggle = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest))
    } else {
      if (selectedInterests.length < 8) {
        setSelectedInterests([...selectedInterests, interest])
      }
    }
  }

  const handleFinish = async () => {
    setIsLoading(true)

    try {
      // Öğrenme stilini hesapla
      const styleScores = {
        visual: 0,
        auditory: 0,
        kinesthetic: 0,
        theoretical: 0,
        practical: 0,
      }

      Object.entries(learningStyleAnswers).forEach(([questionId, answer]) => {
        const question = LEARNING_STYLE_QUESTIONS.find((q) => q.id === parseInt(questionId))
        const option = question?.options.find((o) => o.value === answer)
        if (option) {
          styleScores[option.value] += option.score
        }
      })

      const preferences = {
        visual: styleScores.visual > 4,
        auditory: styleScores.auditory > 4,
        practical: styleScores.practical > 4,
        theoretical: styleScores.theoretical > 4,
      }

      const learningStyle =
        styleScores.visual > styleScores.auditory && styleScores.visual > styleScores.kinesthetic
          ? 'VISUAL'
          : styleScores.auditory > styleScores.kinesthetic
          ? 'AUDITORY'
          : styleScores.kinesthetic > 0
          ? 'KINESTHETIC'
          : 'MIXED'

      // Profil ve pattern oluştur
      const profileData = {
        interests: selectedInterests,
        goals: [
          {
            type: 'internship',
            description: goals.internship,
            deadline: new Date(Date.now() + parseInt(goals.timeline) * 30 * 24 * 60 * 60 * 1000).toISOString(),
          },
          {
            type: 'skill',
            description: goals.skills,
          },
        ],
        learningStyle,
        preferences,
      }

      // API'ye gönder
      const res = await fetch('/api/profile/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      })

      if (res.ok) {
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Profil oluşturma hatası:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 dark:from-blue-950/40 to-indigo-100 dark:to-indigo-950/40 p-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex-1 h-2 mx-1 rounded-full ${
                  s <= step ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
                }`}
              />
            ))}
          </div>
          <p className="text-center text-sm text-muted-foreground">
            Adım {step} / 3
          </p>
        </div>

        {/* Step 1: İlgi Alanları */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>İlgi Alanlarınızı Seçin</CardTitle>
              <CardDescription>
                En az 3, en fazla 8 ilgi alanı seçebilirsiniz. Bu seçimler size özel içerik önermemize yardımcı olacak.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {JOURNALISM_INTERESTS.map((interest) => (
                  <div key={interest} className="flex items-center space-x-2">
                    <Checkbox
                      id={interest}
                      checked={selectedInterests.includes(interest)}
                      onCheckedChange={() => handleInterestToggle(interest)}
                      disabled={
                        !selectedInterests.includes(interest) &&
                        selectedInterests.length >= 8
                      }
                    />
                    <Label htmlFor={interest} className="cursor-pointer">
                      {interest}
                    </Label>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex justify-between items-center">
                <p className="text-sm text-muted-foreground">
                  Seçilen: {selectedInterests.length} / 8
                </p>
                <Button
                  onClick={() => setStep(2)}
                  disabled={selectedInterests.length < 3}
                >
                  Devam Et
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Hedefler */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Hedeflerinizi Belirleyin</CardTitle>
              <CardDescription>
                Kariyer hedefleriniz, öğrenmek istediğiniz beceriler ve zaman çizelgeniz
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Staj/Kariyer Hedefi</Label>
                <Textarea
                  placeholder="Örn: Büyük bir haber ajansında staj yapmak istiyorum"
                  value={goals.internship}
                  onChange={(e) => setGoals({ ...goals, internship: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Geliştirmek İstediğiniz Beceriler</Label>
                <Textarea
                  placeholder="Örn: Araştırmacı gazetecilik, veri analizi, video prodüksiyonu"
                  value={goals.skills}
                  onChange={(e) => setGoals({ ...goals, skills: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Hedef Zaman Çizelgesi</Label>
                <RadioGroup
                  value={goals.timeline}
                  onValueChange={(value) => setGoals({ ...goals, timeline: value })}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="3" id="3months" />
                    <Label htmlFor="3months">3 Ay</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="6" id="6months" />
                    <Label htmlFor="6months">6 Ay</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="12" id="12months" />
                    <Label htmlFor="12months">12 Ay</Label>
                  </div>
                </RadioGroup>
              </div>

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Geri
                </Button>
                <Button onClick={() => setStep(3)}>Devam Et</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Öğrenme Stili */}
        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Öğrenme Stilinizi Belirleyelim</CardTitle>
              <CardDescription>
                Bu sorular sayesinde size en uygun öğrenme yöntemlerini önereceğiz
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {LEARNING_STYLE_QUESTIONS.map((question) => (
                <div key={question.id} className="space-y-3">
                  <Label className="text-base">{question.question}</Label>
                  <RadioGroup
                    value={learningStyleAnswers[question.id] || ''}
                    onValueChange={(value) =>
                      setLearningStyleAnswers({ ...learningStyleAnswers, [question.id]: value })
                    }
                  >
                    {question.options.map((option, idx) => (
                      <div key={idx} className="flex items-center space-x-2">
                        <RadioGroupItem value={option.value} id={`q${question.id}-${idx}`} />
                        <Label htmlFor={`q${question.id}-${idx}`}>{option.text}</Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>
              ))}

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep(2)}>
                  Geri
                </Button>
                <Button
                  onClick={handleFinish}
                  disabled={
                    isLoading ||
                    Object.keys(learningStyleAnswers).length !== LEARNING_STYLE_QUESTIONS.length
                  }
                >
                  {isLoading ? 'Profil Oluşturuluyor...' : 'Tamamla'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
