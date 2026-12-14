import os
from typing import List, Optional
from dotenv import load_dotenv

from langchain_core.messages import SystemMessage, HumanMessage, AIMessage
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.output_parsers import StrOutputParser

from schemas import ChatMessageItem
from core_features.base_rag import (
    get_chat_model,
    build_chroma_rag_context,
)

load_dotenv()


# ============================================================
# [SECTION 1] RAG RETRIEVER FOR USER'S QUESTION OVER LEFT-PANEL SOURCE
#    (Adapted from RAG/3.Vector_store/chroma_demo.py)
# ============================================================

def retrieve_relevant_chunks(source_text: str, question: str) -> str:
    return build_chroma_rag_context(
        text=source_text,
        collection_name="summora_chat_rag",
        query=question,
        chunk_size=1000,
        chunk_overlap=200,
        k=5,
    )


# ============================================================
# [SECTION 2] CONVERSATIONAL CHATBOT CHAIN
#    (Adapted from Langchain_prompts/20_chatbot_using_chatpromptTemplate.py & 21_chatbot.py)
# ============================================================

async def run_conversational_rag_qa(
    doc_title: str,
    retrieved_context: str,
    question: str,
    history: List[ChatMessageItem],
) -> Optional[str]:
    model = get_chat_model(temperature=0.6)
    if model is None:
        return None

    # --------------------------------------------------
    # 1. Convert history into HumanMessage & AIMessage list
    # --------------------------------------------------
    lc_history = []
    for item in history[-6:]:
        if item.role == "user":
            lc_history.append(HumanMessage(content=item.text))
        else:
            lc_history.append(AIMessage(content=item.text))

    # --------------------------------------------------
    # 2. ChatPromptTemplate with MessagesPlaceholder("history")
    # --------------------------------------------------
    prompt = ChatPromptTemplate.from_messages([
        (
            "system",
            "You are Summora AI, a helpful research and study assistant for the document '{doc_title}'. "
            "Use the retrieved RAG context below to give clear, accurate, and concise answers.\n\n"
            "Retrieved Context:\n{context}"
            "If you don't know the answer, answer according to your knowledge.",
        ),
        MessagesPlaceholder(variable_name="history"),
        ("human", "{question}"),
    ])

    parser = StrOutputParser()

    # --------------------------------------------------
    # 3. Create LCEL Chain (`prompt | model | parser`) & Invoke
    # --------------------------------------------------
    chain = prompt | model | parser

    try:
        response = chain.invoke({
            "doc_title": doc_title,
            "context": retrieved_context,
            "history": lc_history,
            "question": question,
        })
        return response
    except Exception:
        return None
