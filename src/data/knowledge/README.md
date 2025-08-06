# Knowledge Base Structure

## Overview
This directory contains Sue Larkey's authoritative knowledge base for autism and neurodiversity support.

## Directory Structure

### `/courses`
Contains transcripts and materials from Sue Larkey's 16 professional development courses.
- Each course should be in its own subdirectory
- Format: Plain text or JSON files
- Include metadata about topics, target audience, and key concepts

### `/books`
Text content from Sue Larkey's published books.
- Each book in its own subdirectory
- Chapter-by-chapter organization
- Maintain original structure and headings

### `/templates`
Ready-to-use templates and tools:
- IEP templates
- Behavior support plans
- Visual schedules
- Communication boards
- Assessment tools

### `/metadata`
Index and categorization files:
- `topics.json` - Topic taxonomy
- `keywords.json` - Searchable keywords and phrases
- `concepts.json` - Semantic concept mapping
- `strategies.json` - Quick reference strategies

## Content Guidelines

1. **Authenticity**: All content must be from Sue Larkey's official materials
2. **Organization**: Maintain clear structure for easy retrieval
3. **Metadata**: Tag content with relevant topics and keywords
4. **Updates**: Version control any content updates

## File Naming Convention

```
[source]_[topic]_[subtopic].[ext]
```

Examples:
- `course01_sensory_strategies.txt`
- `book_autism_classroom_chapter03.json`
- `template_iep_behavior_support.md`

## Loading Content

Content is loaded via `/src/lib/knowledge/loader.ts` which:
1. Reads all files from this directory
2. Parses metadata
3. Creates searchable index
4. Prepares for Gemini API context

## Security

- This content is read-only in production
- No user uploads or modifications allowed
- Backed up regularly
- Access controlled via API endpoints only