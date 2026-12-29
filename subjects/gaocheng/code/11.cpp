// 11　闭区间还剩一个数要不要查
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int binaryFind(const int a[],int n,int x){
    int l=0,r=n-1;
    while(l<=r){
        int m=l+(r-l)/2;
        if(a[m]==x) return m;
        if(a[m]<x) l=m+1;
        else r=m-1;
    }
    return -1;
}
int main(){
    int a[]={1,3,5,7,9,11};
    for(int x:{11,1,6}) cout<<binaryFind(a,6,x)<<" ";
    return 0;
}
