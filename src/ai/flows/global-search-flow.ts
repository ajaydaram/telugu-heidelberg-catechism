'use server';
/**
 * @fileOverview A server-side AI search agent for the Telugu Christian Creeds & Catechisms Library.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {getLibraryFullText} from '@/app/lib/data/library-data';

const SearchResultSnippetSchema = z.object({
  documentId: z.string().describe('The document id from the library (e.g., "heidelberg", "apostles-creed", "nicene-creed", "chalcedonian-creed", "athanasian-creed", "westminster-shorter", "belgic-confession").'),
  documentTitle: z.string().describe('The Telugu title of the document.'),
  sectionTitle: z.string().describe("The section or Lord's Day title."),
  content: z.string().describe('The relevant snippet or Q&A text in Telugu.'),
  referenceId: z.string().describe('A reference ID (e.g., "q1", "ac-1", "wsc-1").'),
  lordsDayNumber: z.number().int().min(1).max(52).optional().describe("The Lord's Day number (1 to 52) if from Heidelberg Catechism."),
  questionNumber: z.number().int().min(1).max(129).optional().describe('The question number if from Heidelberg Catechism.'),
});

const GlobalSearchInputSchema = z.object({
  query: z.string().min(1).max(500).describe("The user's natural language query in Telugu or English."),
});
export type GlobalSearchInput = z.infer<typeof GlobalSearchInputSchema>;

const PromptInputSchema = z.object({
  query: z.string(),
  libraryContext: z.string(),
});

const GlobalSearchOutputSchema = z.object({
  answer: z.string().describe('A comprehensive answer in Telugu synthesizing relevant teachings across the creeds and catechisms.'),
  snippets: z.array(SearchResultSnippetSchema).describe('Specific relevant passages from the documents.'),
});
export type GlobalSearchOutput = z.infer<typeof GlobalSearchOutputSchema>;

export async function globalSearch(input: GlobalSearchInput): Promise<GlobalSearchOutput> {
  return globalSearchFlow(input);
}

const globalSearchPrompt = ai.definePrompt({
  name: 'globalSearchPrompt',
  input: {schema: PromptInputSchema},
  output: {schema: GlobalSearchOutputSchema},
  prompt: `మీరు తెలుగు క్రైస్తవ విశ్వాస ప్రమాణాలు మరియు జ్ఞానబోధల గ్రంథాలయం (జ్ఞాన బోధ) కోసం AI నిపుణులు.
క్రింద అందించబడిన "libraryContext" లో హీడెల్‌బర్గ్ కాటెకిజమ్ (52 ప్రభు దినములు, 129 ప్రశ్నలు) తో పాటు అపొస్తలుల ప్రమాణం, నీసియ ప్రమాణం, కల్సెదోన్ నిర్వచనం, అథనాసియస్ ప్రమాణం, వెస్ట్‌మినిస్టర్ లఘు కాటెకిజమ్, మరియు బెల్జిక్ విశ్వాస ప్రకటన ఉన్నాయి.

వినియోగదారు అడిగే "query" (తెలుగు లేదా ఆంగ్లంలో ఉండవచ్చు) కు సంబంధించి అన్ని గ్రంథాల నుండి అత్యంత ఖచ్చితమైన సమాచారాన్ని కనుగొనండి.

మీ జవాబు ఈ క్రింది విధంగా ఉండాలి:
1. "answer": వినియోగదారు ప్రశ్నకు వివిధ ప్రమాణాలు మరియు కాటెకిజమ్ బోధనల ఆధారంగా తెలుగులో స్పష్టమైన సారాంశాన్ని అందించండి.
2. "snippets": ఆధారమైన నిర్దిష్ట భాగాలను (గరిష్టంగా 5) అందించండి. ప్రతి స్నిప్పెట్‌లో ఖచ్చితమైన documentId ఇవ్వండి; హీడెల్‌బర్గ్ నుండి అయితే lordsDayNumber (1-52) మరియు questionNumber (1-129) తప్పనిసరిగా ఇవ్వండి.

వినియోగదారు ప్రశ్న: "{{{query}}}"

గ్రంథాలయ డేటా:
{{{libraryContext}}}
`,
});

const globalSearchFlow = ai.defineFlow(
  {
    name: 'globalSearchFlow',
    inputSchema: GlobalSearchInputSchema,
    outputSchema: GlobalSearchOutputSchema,
  },
  async (input) => {
    const libraryContext = getLibraryFullText();
    const {output} = await globalSearchPrompt({
      query: input.query.trim(),
      libraryContext,
    });
    if (!output) {
      throw new Error('AI failed to generate a response.');
    }
    return output;
  }
);
