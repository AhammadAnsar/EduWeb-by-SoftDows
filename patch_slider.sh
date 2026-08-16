#!/bin/bash
cat << 'INNER_EOF' > src/lib/services/sliderService.ts
import { collection, doc, getDocs, getDoc, setDoc, deleteDoc, query, where, orderBy, writeBatch } from 'firebase/firestore';
import { db } from '@/src/lib/firebase/config';
import { HeroSlide } from '@/src/types';

export class SliderService {
  public static async getSliders(tenantId: string = 'INST-DEMO', includeDrafts: boolean = false): Promise<HeroSlide[]> {
    try {
      const collRef = collection(db, 'institutions', tenantId, 'sliders');
      let qBase: any = collRef;
      
      if (!includeDrafts) {
        qBase = query(collRef, where('status', '==', 'published'));
      }
      
      const snap = await getDocs(qBase);
      let slides = snap.docs.map(d => d.data() as HeroSlide);
      
      if (!includeDrafts) {
        slides = slides.filter(s => s.active);
      }
      
      return slides.sort((a, b) => a.sortOrder - b.sortOrder);
    } catch (err) {
      console.error('Error fetching sliders:', err);
      return [];
    }
  }

  public static async getSlider(id: string, tenantId: string = 'INST-DEMO'): Promise<HeroSlide | null> {
    try {
      const docRef = doc(db, 'institutions', tenantId, 'sliders', id);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return snap.data() as HeroSlide;
      }
      return null;
    } catch (err) {
      console.error('Error fetching slider:', err);
      return null;
    }
  }

  public static async createSlider(slide: Omit<HeroSlide, 'id' | 'createdAt' | 'updatedAt' | 'tenantId'>, tenantId: string = 'INST-DEMO'): Promise<HeroSlide> {
    const slideRef = doc(collection(db, 'institutions', tenantId, 'sliders'));
    const now = new Date().toISOString();
    
    const newSlide: HeroSlide = {
      ...slide,
      id: slideRef.id,
      tenantId,
      createdAt: now,
      updatedAt: now,
    };

    await setDoc(slideRef, newSlide);
    return newSlide;
  }

  public static async updateSlider(id: string, updates: Partial<HeroSlide>, tenantId: string = 'INST-DEMO'): Promise<void> {
    const slideRef = doc(db, 'institutions', tenantId, 'sliders', id);
    await setDoc(slideRef, {
      ...updates,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  }

  public static async deleteSlider(id: string, tenantId: string = 'INST-DEMO'): Promise<void> {
    const slideRef = doc(db, 'institutions', tenantId, 'sliders', id);
    await deleteDoc(slideRef);
  }

  public static async reorderSliders(orderedIds: string[], tenantId: string = 'INST-DEMO'): Promise<void> {
    const batch = writeBatch(db);
    orderedIds.forEach((id, index) => {
      const slideRef = doc(db, 'institutions', tenantId, 'sliders', id);
      batch.update(slideRef, { sortOrder: index });
    });
    await batch.commit();
  }
}
INNER_EOF
