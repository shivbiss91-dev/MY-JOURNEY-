from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from core.database import get_db
from core.security import get_current_user
from db.models import Food, Meal, User

router = APIRouter(prefix="/v1/nutrition", tags=["Nutrition & Indian Foods"])


class MealCreateRequest(BaseModel):
    food_id: Optional[str] = None
    name: Optional[str] = None
    category: str = "Lunch"
    servings: float = Field(default=1.0, gt=0, le=20)
    calories: Optional[int] = Field(default=None, ge=0, le=5000)
    protein_grams: Optional[float] = Field(default=None, ge=0, le=500)
    carb_grams: Optional[float] = Field(default=None, ge=0, le=800)
    fat_grams: Optional[float] = Field(default=None, ge=0, le=400)


@router.get("/foods")
def search_foods(
    q: Optional[str] = None,
    cuisine: Optional[str] = None,
    db: Session = Depends(get_db),
):
    rows = db.query(Food).all()
    results = []
    for f in rows:
        if cuisine and cuisine.lower() != "all" and f.cuisine.lower() != cuisine.lower():
            continue
        if q and q.strip().lower() not in f.name.lower():
            continue
        results.append(
            {
                "id": f.id,
                "name": f.name,
                "cuisine": f.cuisine,
                "serving_label": f.serving_label,
                "calories": f.calories,
                "protein_grams": f.protein_grams,
                "carb_grams": f.carb_grams,
                "fat_grams": f.fat_grams,
                "fiber_grams": f.fiber_grams,
            }
        )
    return results


@router.get("/meals")
def list_meals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = (
        db.query(Meal)
        .filter(Meal.user_id == current_user.id)
        .order_by(Meal.logged_at.desc())
        .limit(50)
        .all()
    )
    totals = {
        "calories": sum(m.calories for m in rows),
        "protein_grams": round(sum(m.protein_grams for m in rows), 1),
        "carb_grams": round(sum(m.carb_grams for m in rows), 1),
        "fat_grams": round(sum(m.fat_grams for m in rows), 1),
    }
    return {
        "totals": totals,
        "items": [
            {
                "id": m.id,
                "name": m.name,
                "category": m.category,
                "servings": m.servings,
                "calories": m.calories,
                "protein_grams": m.protein_grams,
                "carb_grams": m.carb_grams,
                "fat_grams": m.fat_grams,
                "logged_at": m.logged_at.isoformat(),
            }
            for m in rows
        ],
    }


@router.post("/meals", status_code=201)
def log_meal(
    req: MealCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if req.food_id:
        food = db.get(Food, req.food_id)
        if not food:
            raise HTTPException(status_code=404, detail="Food item not found")
        name = food.name
        calories = round(food.calories * req.servings)
        protein = round(food.protein_grams * req.servings, 1)
        carbs = round(food.carb_grams * req.servings, 1)
        fat = round(food.fat_grams * req.servings, 1)
    else:
        if not req.name or req.calories is None:
            raise HTTPException(status_code=400, detail="Provide food_id or custom name + calories")
        name = req.name.strip()
        calories = round(req.calories * req.servings)
        protein = round((req.protein_grams or 0.0) * req.servings, 1)
        carbs = round((req.carb_grams or 0.0) * req.servings, 1)
        fat = round((req.fat_grams or 0.0) * req.servings, 1)

    meal = Meal(
        user_id=current_user.id,
        food_id=req.food_id,
        name=name,
        category=req.category,
        servings=req.servings,
        calories=calories,
        protein_grams=protein,
        carb_grams=carbs,
        fat_grams=fat,
    )
    db.add(meal)
    db.commit()
    return {"id": meal.id, "name": meal.name, "calories": meal.calories, "protein_grams": meal.protein_grams}


@router.delete("/meals/{meal_id}")
def delete_meal(
    meal_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    row = db.query(Meal).filter(Meal.id == meal_id, Meal.user_id == current_user.id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Meal not found")
    db.delete(row)
    db.commit()
    return {"deleted": meal_id}
